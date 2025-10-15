import { Test, TestingModule } from '@nestjs/testing';
import { SendMessageUseCase } from '../../../../src/contexts/whatsapp-management/application/use-cases/send-message.use-case';
import { WhatsAppApiService } from '../../../../src/contexts/whatsapp-management/application/ports/services/whatsapp-api.service';
import { WhatsAppAccountRepository } from '../../../../src/contexts/whatsapp-management/application/ports/repositories/whatsapp-account.repository';
import { MessageRepository } from '../../../../src/contexts/whatsapp-management/application/ports/repositories/message.repository';
import { WhatsAppAccount } from '../../../../src/contexts/whatsapp-management/domain/entities/whatsapp-account.entity';
import { Message } from '../../../../src/contexts/whatsapp-management/domain/entities/message.entity';
import { MessageContent } from '../../../../src/contexts/whatsapp-management/domain/value-objects/message-content.vo';
import { SendMessageDto } from '../../../../src/contexts/whatsapp-management/presentation/api/dto/send-message.dto';
import { TenantNotFoundException } from '../../../../src/shared/exceptions/domain.exceptions';

describe('SendMessageUseCase', () => {
  let useCase: SendMessageUseCase;
  let whatsAppAccountRepository: jest.Mocked<WhatsAppAccountRepository>;
  let messageRepository: jest.Mocked<MessageRepository>;
  let whatsAppApiService: jest.Mocked<WhatsAppApiService>;

  const mockWhatsAppAccountRepository = {
    findByPhoneNumber: jest.fn(),
    save: jest.fn(),
    findById: jest.fn(),
    findByTenantId: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  const mockMessageRepository = {
    save: jest.fn(),
    update: jest.fn(),
    findById: jest.fn(),
    findByTenantId: jest.fn(),
    findByWhatsAppAccountId: jest.fn(),
    delete: jest.fn(),
  };

  const mockWhatsAppApiService = {
    sendMessage: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SendMessageUseCase,
        {
          provide: 'WhatsAppAccountRepository',
          useValue: mockWhatsAppAccountRepository,
        },
        {
          provide: 'MessageRepository',
          useValue: mockMessageRepository,
        },
        {
          provide: 'WhatsAppApiService',
          useValue: mockWhatsAppApiService,
        },
      ],
    }).compile();

    useCase = module.get<SendMessageUseCase>(SendMessageUseCase);
    whatsAppAccountRepository = module.get('WhatsAppAccountRepository');
    messageRepository = module.get('MessageRepository');
    whatsAppApiService = module.get('WhatsAppApiService');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('execute', () => {
    const tenantId = 'tenant-123';
    const validSendMessageDto: SendMessageDto = {
      from: '+1234567890',
      to: '+0987654321',
      type: 'text',
      content: {
        text: 'Hello World'
      }
    };

    const mockWhatsAppAccount = {
      id: 'account-123',
      tenantId: 'tenant-123',
      phoneNumberId: 'phone-123',
      accessToken: 'token-123',
      status: 'verified',
      canSendMessages: jest.fn().mockReturnValue(true),
    } as any;

    it('should successfully send a text message', async () => {
      // Arrange
      const mockMessage = {
        id: 'message-123',
        markAsSent: jest.fn().mockReturnValue({ id: 'message-123', status: 'sent' }),
      } as any;

      const mockApiResponse = {
        messageId: 'whatsapp-msg-123',
        status: 'sent'
      };

      whatsAppAccountRepository.findByPhoneNumber.mockResolvedValue(mockWhatsAppAccount);
      messageRepository.save.mockResolvedValue(mockMessage);
      whatsAppApiService.sendMessage.mockResolvedValue(mockApiResponse);
      messageRepository.update.mockResolvedValue({ ...mockMessage, status: 'sent' });

      // Act
      const result = await useCase.execute(tenantId, validSendMessageDto);

      // Assert
      expect(whatsAppAccountRepository.findByPhoneNumber).toHaveBeenCalledWith(validSendMessageDto.from);
      expect(mockWhatsAppAccount.canSendMessages).toHaveBeenCalled();
      expect(messageRepository.save).toHaveBeenCalledWith(expect.any(Object));
      expect(whatsAppApiService.sendMessage).toHaveBeenCalledWith(
        mockWhatsAppAccount.phoneNumberId,
        mockWhatsAppAccount.accessToken,
        validSendMessageDto.to,
        expect.any(MessageContent)
      );
      expect(result.status).toBe('sent');
    });

    it('should throw TenantNotFoundException when WhatsApp account not found', async () => {
      // Arrange
      whatsAppAccountRepository.findByPhoneNumber.mockResolvedValue(null);

      // Act & Assert
      await expect(useCase.execute(tenantId, validSendMessageDto)).rejects.toThrow(TenantNotFoundException);
      expect(whatsAppAccountRepository.findByPhoneNumber).toHaveBeenCalledWith(validSendMessageDto.from);
      expect(messageRepository.save).not.toHaveBeenCalled();
    });

    it('should throw TenantNotFoundException when account belongs to different tenant', async () => {
      // Arrange
      const differentTenantAccount = { ...mockWhatsAppAccount, tenantId: 'different-tenant' };
      whatsAppAccountRepository.findByPhoneNumber.mockResolvedValue(differentTenantAccount);

      // Act & Assert
      await expect(useCase.execute(tenantId, validSendMessageDto)).rejects.toThrow(TenantNotFoundException);
    });

    it('should throw error when WhatsApp account cannot send messages', async () => {
      // Arrange
      const inactiveAccount = { ...mockWhatsAppAccount, canSendMessages: jest.fn().mockReturnValue(false) };
      whatsAppAccountRepository.findByPhoneNumber.mockResolvedValue(inactiveAccount);

      // Act & Assert
      await expect(useCase.execute(tenantId, validSendMessageDto)).rejects.toThrow('cannot send messages');
    });

    it('should handle template messages correctly', async () => {
      // Arrange
      const templateMessageDto: SendMessageDto = {
        from: '+1234567890',
        to: '+0987654321',
        type: 'template',
        template: {
          name: 'hello_world',
          language: 'en_US',
          components: []
        }
      };

      const mockMessage = {
        id: 'message-123',
        markAsSent: jest.fn().mockReturnValue({ id: 'message-123', status: 'sent' }),
      } as any;

      whatsAppAccountRepository.findByPhoneNumber.mockResolvedValue(mockWhatsAppAccount);
      messageRepository.save.mockResolvedValue(mockMessage);
      whatsAppApiService.sendMessage.mockResolvedValue({ messageId: 'msg-123', status: 'sent' });
      messageRepository.update.mockResolvedValue(mockMessage);

      // Act
      await useCase.execute(tenantId, templateMessageDto);

      // Assert
      expect(whatsAppApiService.sendMessage).toHaveBeenCalledWith(
        mockWhatsAppAccount.phoneNumberId,
        mockWhatsAppAccount.accessToken,
        templateMessageDto.to,
        expect.any(MessageContent)
      );
    });

    it('should mark message as failed when API call fails', async () => {
      // Arrange
      const failedMessage = { 
        id: 'message-123', 
        status: 'failed',
        markAsFailed: jest.fn()
      } as any;
      
      const mockMessage = {
        id: 'message-123',
        markAsFailed: jest.fn().mockReturnValue(failedMessage),
      } as any;

      whatsAppAccountRepository.findByPhoneNumber.mockResolvedValue(mockWhatsAppAccount);
      messageRepository.save.mockResolvedValue(mockMessage);
      whatsAppApiService.sendMessage.mockRejectedValue(new Error('API Error'));
      messageRepository.update.mockResolvedValue(failedMessage);

      // Act & Assert
      await expect(useCase.execute(tenantId, validSendMessageDto)).rejects.toThrow('Failed to send message: API Error');
      expect(mockMessage.markAsFailed).toHaveBeenCalledWith('API Error');
      expect(messageRepository.update).toHaveBeenCalledWith('message-123', failedMessage);
    });

    it('should throw error for unsupported message type', async () => {
      // Arrange
      const invalidMessageDto = {
        ...validSendMessageDto,
        type: 'unsupported'
      } as any;

      whatsAppAccountRepository.findByPhoneNumber.mockResolvedValue(mockWhatsAppAccount);

      // Act & Assert
      await expect(useCase.execute(tenantId, invalidMessageDto)).rejects.toThrow('Unsupported message type');
    });
  });
});