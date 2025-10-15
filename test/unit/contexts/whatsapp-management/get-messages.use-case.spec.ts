import { Test, TestingModule } from '@nestjs/testing';
import { GetMessagesUseCase } from '../../../../src/contexts/whatsapp-management/application/use-cases/get-messages.use-case';
import { MessageRepository } from '../../../../src/contexts/whatsapp-management/application/ports/repositories/message.repository';
import { Message } from '../../../../src/contexts/whatsapp-management/domain/entities/message.entity';
import { PaginationOptions, PaginationResult } from '../../../../src/shared/types/common.types';

describe('GetMessagesUseCase', () => {
  let useCase: GetMessagesUseCase;
  let messageRepository: jest.Mocked<MessageRepository>;

  const mockMessageRepository = {
    findByTenant: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
    findById: jest.fn(),
    findByTenantId: jest.fn(),
    findByWhatsAppAccountId: jest.fn(),
    delete: jest.fn(),
    countByTenantAndDirection: jest.fn(),
    countByTenantAndStatus: jest.fn(),
    countUniqueContactsByTenant: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetMessagesUseCase,
        {
          provide: 'MessageRepository',
          useValue: mockMessageRepository,
        },
      ],
    }).compile();

    useCase = module.get<GetMessagesUseCase>(GetMessagesUseCase);
    messageRepository = module.get('MessageRepository');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('execute', () => {
    const tenantId = 'tenant-123';

    it('should return paginated messages for tenant', async () => {
      // Arrange
      const expectedMessages = [
        {
          id: 'msg-1',
          fromPhoneNumber: '+1234567890',
          toPhoneNumber: '+0987654321',
          content: { text: 'Hello' },
          status: 'sent',
          tenantId: 'tenant-123'
        },
        {
          id: 'msg-2',
          fromPhoneNumber: '+0987654321',
          toPhoneNumber: '+1234567890',
          content: { text: 'Hi there' },
          status: 'delivered',
          tenantId: 'tenant-123'
        }
      ] as any;

      const expectedResult: PaginationResult<Message> = {
        data: expectedMessages,
        pagination: {
          page: 1,
          limit: 10,
          total: 2,
          pages: 1
        }
      };

      messageRepository.findByTenant.mockResolvedValue(expectedResult);

      // Act
      const result = await useCase.execute(tenantId);

      // Assert
      expect(messageRepository.findByTenant).toHaveBeenCalledWith(tenantId, undefined);
      expect(result).toEqual(expectedResult);
    });

    it('should pass pagination options to repository', async () => {
      // Arrange
      const paginationOptions: PaginationOptions = {
        page: 2,
        limit: 5
      };

      const expectedResult: PaginationResult<Message> = {
        data: [],
        pagination: {
          page: 2,
          limit: 5,
          total: 0,
          pages: 0
        }
      };

      messageRepository.findByTenant.mockResolvedValue(expectedResult);

      // Act
      await useCase.execute(tenantId, paginationOptions);

      // Assert
      expect(messageRepository.findByTenant).toHaveBeenCalledWith(tenantId, paginationOptions);
    });

    it('should pass filter options to repository', async () => {
      // Arrange
      const filterOptions = {
        page: 1,
        limit: 10,
        fromPhoneNumber: '+1234567890',
        toPhoneNumber: '+0987654321',
        status: 'sent',
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-01-31')
      };

      const expectedResult: PaginationResult<Message> = {
        data: [],
        pagination: {
          page: 1,
          limit: 10,
          total: 0,
          pages: 0
        }
      };

      messageRepository.findByTenant.mockResolvedValue(expectedResult);

      // Act
      await useCase.execute(tenantId, filterOptions);

      // Assert
      expect(messageRepository.findByTenant).toHaveBeenCalledWith(tenantId, filterOptions);
    });

    it('should combine pagination and filter options', async () => {
      // Arrange
      const combinedOptions = {
        page: 1,
        limit: 20,
        fromPhoneNumber: '+1234567890',
        status: 'delivered'
      };

      const expectedResult: PaginationResult<Message> = {
        data: [],
        pagination: {
          page: 1,
          limit: 20,
          total: 0,
          pages: 0
        }
      };

      messageRepository.findByTenant.mockResolvedValue(expectedResult);

      // Act
      await useCase.execute(tenantId, combinedOptions);

      // Assert
      expect(messageRepository.findByTenant).toHaveBeenCalledWith(tenantId, combinedOptions);
    });

    it('should handle empty results', async () => {
      // Arrange
      const expectedResult: PaginationResult<Message> = {
        data: [],
        pagination: {
          page: 1,
          limit: 10,
          total: 0,
          pages: 0
        }
      };

      messageRepository.findByTenant.mockResolvedValue(expectedResult);

      // Act
      const result = await useCase.execute(tenantId);

      // Assert
      expect(result.data).toHaveLength(0);
      expect(result.pagination.total).toBe(0);
    });

    it('should handle repository errors', async () => {
      // Arrange
      messageRepository.findByTenant.mockRejectedValue(new Error('Database error'));

      // Act & Assert
      await expect(useCase.execute(tenantId)).rejects.toThrow('Database error');
    });

    it('should work with all filter combinations', async () => {
      // Arrange
      const allFilters = {
        page: 3,
        limit: 15,
        fromPhoneNumber: '+1111111111',
        toPhoneNumber: '+2222222222',
        startDate: new Date('2024-02-01'),
        endDate: new Date('2024-02-28'),
        status: 'read'
      };

      const mockMessages = [
        {
          id: 'msg-filtered',
          fromPhoneNumber: '+1111111111',
          toPhoneNumber: '+2222222222',
          status: 'read'
        }
      ] as any;

      const expectedResult: PaginationResult<Message> = {
        data: mockMessages,
        pagination: {
          page: 3,
          limit: 15,
          total: 1,
          pages: 1
        }
      };

      messageRepository.findByTenant.mockResolvedValue(expectedResult);

      // Act
      const result = await useCase.execute(tenantId, allFilters);

      // Assert
      expect(messageRepository.findByTenant).toHaveBeenCalledWith(tenantId, allFilters);
      expect(result).toEqual(expectedResult);
    });
  });
});