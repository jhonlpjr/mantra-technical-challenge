import { Test, TestingModule } from '@nestjs/testing';
import { ProcessWebhookUseCase } from '../../../../src/contexts/whatsapp-management/application/use-cases/process-webhook.use-case';
import { WhatsAppAccountRepository } from '../../../../src/contexts/whatsapp-management/application/ports/repositories/whatsapp-account.repository';
import { MessageRepository } from '../../../../src/contexts/whatsapp-management/application/ports/repositories/message.repository';

describe('ProcessWebhookUseCase', () => {
  let useCase: ProcessWebhookUseCase;
  let whatsAppAccountRepository: jest.Mocked<WhatsAppAccountRepository>;
  let messageRepository: jest.Mocked<MessageRepository>;

  const mockWhatsAppAccountRepository = {
    findByPhoneNumberId: jest.fn(),
    findByPhoneNumber: jest.fn(),
    save: jest.fn(),
    findById: jest.fn(),
    findByTenantId: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  const mockMessageRepository = {
    findById: jest.fn(),
    findByMessageId: jest.fn(),
    findByTenant: jest.fn(),
    findConversation: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
    updateByMessageId: jest.fn(),
    delete: jest.fn(),
    countByTenantAndDirection: jest.fn(),
    countByTenantAndStatus: jest.fn(),
    countUniqueContactsByTenant: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProcessWebhookUseCase,
        {
          provide: 'WhatsAppAccountRepository',
          useValue: mockWhatsAppAccountRepository,
        },
        {
          provide: 'MessageRepository',
          useValue: mockMessageRepository,
        },
      ],
    }).compile();

    useCase = module.get<ProcessWebhookUseCase>(ProcessWebhookUseCase);
    whatsAppAccountRepository = module.get('WhatsAppAccountRepository');
    messageRepository = module.get('MessageRepository');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('execute', () => {
    const mockWebhookPayload = {
      object: 'whatsapp_business_account',
      entry: [
        {
          id: 'business-account-123',
          changes: [
            {
              value: {
                messaging_product: 'whatsapp',
                metadata: {
                  display_phone_number: '+1234567890',
                  phone_number_id: 'phone-123',
                },
                messages: [
                  {
                    from: '+0987654321',
                    id: 'msg-123',
                    timestamp: '1640995200',
                    type: 'text',
                    text: { body: 'Hello World' }
                  }
                ]
              },
              field: 'messages'
            }
          ]
        }
      ]
    };

    const mockWhatsAppAccount = {
      id: 'account-123',
      tenantId: 'tenant-123',
      phoneNumberId: 'phone-123',
      phoneNumber: '+1234567890',
      status: 'verified',
      hasWebhook: jest.fn().mockReturnValue(false),
      webhookUrl: null
    };

    it('should process incoming message webhook successfully', async () => {
      // Arrange
      whatsAppAccountRepository.findByPhoneNumberId.mockResolvedValue(mockWhatsAppAccount as any);
      messageRepository.save.mockResolvedValue({} as any);

      // Act
      const result = await useCase.execute(mockWebhookPayload);

      // Assert
      expect(whatsAppAccountRepository.findByPhoneNumberId).toHaveBeenCalledWith('phone-123');
      expect(messageRepository.save).toHaveBeenCalled();
      expect(result).toBeUndefined(); // Method returns void
    });

    it('should process message status update webhook', async () => {
      // Arrange
      const statusWebhook = {
        object: 'whatsapp_business_account',
        entry: [
          {
            id: 'business-account-123',
            changes: [
              {
                value: {
                  messaging_product: 'whatsapp',
                  metadata: {
                    display_phone_number: '+1234567890',
                    phone_number_id: 'phone-123',
                  },
                  statuses: [
                    {
                      id: 'msg-456',
                      status: 'delivered' as const,
                      timestamp: '1640995300',
                      recipient_id: '+0987654321'
                    }
                  ]
                },
                field: 'messages'
              }
            ]
          }
        ]
      };

      const mockMessage = {
        id: 'local-msg-456',
        markAsDelivered: jest.fn().mockReturnValue({ id: 'local-msg-456', status: 'delivered' })
      };

      whatsAppAccountRepository.findByPhoneNumberId.mockResolvedValue(mockWhatsAppAccount as any);
      messageRepository.findByMessageId.mockResolvedValue(mockMessage as any);
      messageRepository.updateByMessageId.mockResolvedValue(mockMessage as any);

      // Act
      const result = await useCase.execute(statusWebhook);

      // Assert
      expect(messageRepository.findByMessageId).toHaveBeenCalledWith('msg-456');
      expect(mockMessage.markAsDelivered).toHaveBeenCalled();
      expect(messageRepository.updateByMessageId).toHaveBeenCalled();
      expect(result).toBeUndefined(); // Method returns void
    });

    it('should skip processing when WhatsApp account not found', async () => {
      // Arrange
      whatsAppAccountRepository.findByPhoneNumberId.mockResolvedValue(null);

      // Act
      const result = await useCase.execute(mockWebhookPayload);

      // Assert
      expect(whatsAppAccountRepository.findByPhoneNumberId).toHaveBeenCalledWith('phone-123');
      expect(messageRepository.save).not.toHaveBeenCalled();
      expect(result).toBeUndefined(); // Method returns void
    });

    it('should handle webhook with no messages or statuses', async () => {
      // Arrange
      const emptyWebhook = {
        object: 'whatsapp_business_account',
        entry: [
          {
            id: 'business-account-123',
            changes: [
              {
                value: {
                  messaging_product: 'whatsapp',
                  metadata: {
                    display_phone_number: '+1234567890',
                    phone_number_id: 'phone-123',
                  }
                },
                field: 'messages'
              }
            ]
          }
        ]
      };

      whatsAppAccountRepository.findByPhoneNumberId.mockResolvedValue(mockWhatsAppAccount as any);

      // Act
      const result = await useCase.execute(emptyWebhook);

      // Assert
      expect(whatsAppAccountRepository.findByPhoneNumberId).toHaveBeenCalledWith('phone-123');
      expect(messageRepository.save).not.toHaveBeenCalled();
      expect(result).toBeUndefined();
    });

    it('should handle repository errors gracefully', async () => {
      // Arrange
      whatsAppAccountRepository.findByPhoneNumberId.mockRejectedValue(new Error('Database error'));

      // Act & Assert
      await expect(useCase.execute(mockWebhookPayload)).rejects.toThrow('Database error');
    });

    it('should process multiple messages in single webhook', async () => {
      // Arrange
      const multiMessageWebhook = {
        object: 'whatsapp_business_account',
        entry: [
          {
            id: 'business-account-123',
            changes: [
              {
                value: {
                  messaging_product: 'whatsapp',
                  metadata: {
                    display_phone_number: '+1234567890',
                    phone_number_id: 'phone-123',
                  },
                  messages: [
                    {
                      from: '+0987654321',
                      id: 'msg-1',
                      timestamp: '1640995200',
                      type: 'text',
                      text: { body: 'Hello' }
                    },
                    {
                      from: '+0987654321',
                      id: 'msg-2',
                      timestamp: '1640995300',
                      type: 'text',
                      text: { body: 'World' }
                    }
                  ]
                },
                field: 'messages'
              }
            ]
          }
        ]
      };

      whatsAppAccountRepository.findByPhoneNumberId.mockResolvedValue(mockWhatsAppAccount as any);
      messageRepository.save.mockResolvedValue({} as any);

      // Act
      const result = await useCase.execute(multiMessageWebhook);

      // Assert
      expect(messageRepository.save).toHaveBeenCalledTimes(2);
      expect(result).toBeUndefined();
    });

    it('should ignore non-WhatsApp webhooks', async () => {
      // Arrange
      const nonWhatsAppWebhook = {
        object: 'other_platform',
        entry: []
      };

      // Act
      const result = await useCase.execute(nonWhatsAppWebhook);

      // Assert
      expect(whatsAppAccountRepository.findByPhoneNumberId).not.toHaveBeenCalled();
      expect(messageRepository.save).not.toHaveBeenCalled();
      expect(result).toBeUndefined();
    });
  });
});