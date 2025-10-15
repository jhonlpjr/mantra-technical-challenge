import { Test, TestingModule } from '@nestjs/testing';
import { RegisterWhatsAppAccountUseCase } from '../../../../src/contexts/whatsapp-management/application/use-cases/register-whatsapp-account.use-case';
import { WhatsAppAccountRepository } from '../../../../src/contexts/whatsapp-management/application/ports/repositories/whatsapp-account.repository';
import { WhatsAppAccount } from '../../../../src/contexts/whatsapp-management/domain/entities/whatsapp-account.entity';
import { RegisterWhatsAppAccountDto } from '../../../../src/contexts/whatsapp-management/presentation/api/dto/register-whatsapp-account.dto';
import { WhatsAppAccountAlreadyExistsException } from '../../../../src/shared/exceptions/domain.exceptions';

describe('RegisterWhatsAppAccountUseCase', () => {
  let useCase: RegisterWhatsAppAccountUseCase;
  let whatsAppAccountRepository: jest.Mocked<WhatsAppAccountRepository>;

  const mockWhatsAppAccountRepository = {
    findByPhoneNumber: jest.fn(),
    findByPhoneNumberId: jest.fn(),
    save: jest.fn(),
    findById: jest.fn(),
    findByTenantId: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RegisterWhatsAppAccountUseCase,
        {
          provide: 'WhatsAppAccountRepository',
          useValue: mockWhatsAppAccountRepository,
        },
      ],
    }).compile();

    useCase = module.get<RegisterWhatsAppAccountUseCase>(RegisterWhatsAppAccountUseCase);
    whatsAppAccountRepository = module.get('WhatsAppAccountRepository');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('execute', () => {
    const tenantId = 'tenant-123';
    const validRegisterDto: RegisterWhatsAppAccountDto = {
      phoneNumber: '+1234567890',
      phoneNumberId: 'phone-123',
      businessAccountId: 'business-123',
      displayName: 'Test Business',
      accessToken: 'access-token-123',
      webhookUrl: 'https://example.com/webhook',
      webhookSecret: 'webhook-secret',
      metadata: {
        timezone: 'UTC',
        industry: 'Technology'
      }
    };

    it('should successfully register a new WhatsApp account', async () => {
      // Arrange
      const expectedAccount = {
        id: 'account-123',
        tenantId: 'tenant-123',
        phoneNumber: '+1234567890',
        phoneNumberId: 'phone-123',
        status: 'pending',
      } as any;

      whatsAppAccountRepository.findByPhoneNumber.mockResolvedValue(null);
      whatsAppAccountRepository.findByPhoneNumberId.mockResolvedValue(null);
      whatsAppAccountRepository.save.mockResolvedValue(expectedAccount);

      // Mock the static create method
      const createSpy = jest.spyOn(WhatsAppAccount, 'create').mockReturnValue(expectedAccount);

      // Act
      const result = await useCase.execute(tenantId, validRegisterDto);

      // Assert
      expect(whatsAppAccountRepository.findByPhoneNumber).toHaveBeenCalledWith(validRegisterDto.phoneNumber);
      expect(whatsAppAccountRepository.findByPhoneNumberId).toHaveBeenCalledWith(validRegisterDto.phoneNumberId);
      expect(createSpy).toHaveBeenCalledWith(
        validRegisterDto.phoneNumber,
        validRegisterDto.phoneNumberId,
        validRegisterDto.businessAccountId,
        validRegisterDto.displayName,
        validRegisterDto.accessToken,
        validRegisterDto.webhookUrl,
        validRegisterDto.webhookSecret,
        validRegisterDto.metadata
      );
      expect(whatsAppAccountRepository.save).toHaveBeenCalledWith(expectedAccount);
      expect(result).toEqual(expectedAccount);
    });

    it('should throw WhatsAppAccountAlreadyExistsException when phone number already exists', async () => {
      // Arrange
      const existingAccount = { phoneNumber: '+1234567890' } as any;
      whatsAppAccountRepository.findByPhoneNumber.mockResolvedValue(existingAccount);

      // Act & Assert
      await expect(useCase.execute(tenantId, validRegisterDto)).rejects.toThrow(WhatsAppAccountAlreadyExistsException);
      expect(whatsAppAccountRepository.findByPhoneNumber).toHaveBeenCalledWith(validRegisterDto.phoneNumber);
      expect(whatsAppAccountRepository.findByPhoneNumberId).not.toHaveBeenCalled();
      expect(whatsAppAccountRepository.save).not.toHaveBeenCalled();
    });

    it('should throw WhatsAppAccountAlreadyExistsException when phoneNumberId already exists', async () => {
      // Arrange
      const existingAccount = { phoneNumberId: 'phone-123' } as any;
      whatsAppAccountRepository.findByPhoneNumber.mockResolvedValue(null);
      whatsAppAccountRepository.findByPhoneNumberId.mockResolvedValue(existingAccount);

      // Act & Assert
      await expect(useCase.execute(tenantId, validRegisterDto)).rejects.toThrow(WhatsAppAccountAlreadyExistsException);
      expect(whatsAppAccountRepository.findByPhoneNumber).toHaveBeenCalledWith(validRegisterDto.phoneNumber);
      expect(whatsAppAccountRepository.findByPhoneNumberId).toHaveBeenCalledWith(validRegisterDto.phoneNumberId);
      expect(whatsAppAccountRepository.save).not.toHaveBeenCalled();
    });

    it('should handle repository errors during phone number check', async () => {
      // Arrange
      whatsAppAccountRepository.findByPhoneNumber.mockRejectedValue(new Error('Database error'));

      // Act & Assert
      await expect(useCase.execute(tenantId, validRegisterDto)).rejects.toThrow('Database error');
    });

    it('should handle repository errors during save', async () => {
      // Arrange
      const mockAccount = { id: 'account-123' } as any;
      whatsAppAccountRepository.findByPhoneNumber.mockResolvedValue(null);
      whatsAppAccountRepository.findByPhoneNumberId.mockResolvedValue(null);
      whatsAppAccountRepository.save.mockRejectedValue(new Error('Save failed'));

      jest.spyOn(WhatsAppAccount, 'create').mockReturnValue(mockAccount);

      // Act & Assert
      await expect(useCase.execute(tenantId, validRegisterDto)).rejects.toThrow('Save failed');
    });

    it('should set tenant ID on the created account', async () => {
      // Arrange
      const mockAccount = { 
        id: 'account-123',
        phoneNumber: '+1234567890'
      } as any;

      whatsAppAccountRepository.findByPhoneNumber.mockResolvedValue(null);
      whatsAppAccountRepository.findByPhoneNumberId.mockResolvedValue(null);
      whatsAppAccountRepository.save.mockResolvedValue(mockAccount);

      jest.spyOn(WhatsAppAccount, 'create').mockReturnValue(mockAccount);

      // Act
      await useCase.execute(tenantId, validRegisterDto);

      // Assert
      expect(whatsAppAccountRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({
          tenantId: tenantId
        })
      );
    });

    it('should validate all required fields are passed to WhatsAppAccount.create', async () => {
      // Arrange
      const mockAccount = { id: 'account-123' } as any;
      whatsAppAccountRepository.findByPhoneNumber.mockResolvedValue(null);
      whatsAppAccountRepository.findByPhoneNumberId.mockResolvedValue(null);
      whatsAppAccountRepository.save.mockResolvedValue(mockAccount);

      const createSpy = jest.spyOn(WhatsAppAccount, 'create').mockReturnValue(mockAccount);

      // Act
      await useCase.execute(tenantId, validRegisterDto);

      // Assert
      expect(createSpy).toHaveBeenCalledWith(
        validRegisterDto.phoneNumber,
        validRegisterDto.phoneNumberId,
        validRegisterDto.businessAccountId,
        validRegisterDto.displayName,
        validRegisterDto.accessToken,
        validRegisterDto.webhookUrl,
        validRegisterDto.webhookSecret,
        validRegisterDto.metadata
      );
    });
  });
});