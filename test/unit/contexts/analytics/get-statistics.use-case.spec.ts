import { Test, TestingModule } from '@nestjs/testing';
import { GetStatisticsUseCase } from '../../../../src/contexts/analytics/application/use-cases/get-statistics.use-case';
import { StatisticsResult } from '../../../../src/contexts/analytics/application/ports/dto/statistics-result.dto';
import { MessageRepository } from '../../../../src/contexts/whatsapp-management/application/ports/repositories/message.repository';
import { GetStatisticsQueryDto } from '../../../../src/contexts/whatsapp-management/presentation/api/dto/query.dto';

describe('GetStatisticsUseCase', () => {
  let useCase: GetStatisticsUseCase;
  let messageRepository: jest.Mocked<MessageRepository>;

  const mockMessageRepository = {
    countByTenantAndDirection: jest.fn(),
    countByTenantAndStatus: jest.fn(),
    countUniqueContactsByTenant: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
    findById: jest.fn(),
    findByTenantId: jest.fn(),
    findByWhatsAppAccountId: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetStatisticsUseCase,
        {
          provide: 'MessageRepository',
          useValue: mockMessageRepository,
        },
      ],
    }).compile();

    useCase = module.get<GetStatisticsUseCase>(GetStatisticsUseCase);
    messageRepository = module.get('MessageRepository');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('execute', () => {
    const tenantId = 'tenant-123';
    const mockQuery: GetStatisticsQueryDto = {
      startDate: '2024-01-01T00:00:00.000Z',
      endDate: '2024-01-31T23:59:59.999Z',
    };

    beforeEach(() => {
      // Setup default mock responses
      messageRepository.countByTenantAndDirection
        .mockResolvedValueOnce(100) // totalMessagesSent
        .mockResolvedValueOnce(80);  // totalMessagesReceived
      
      messageRepository.countByTenantAndStatus
        .mockResolvedValueOnce(90)  // sent
        .mockResolvedValueOnce(85)  // delivered
        .mockResolvedValueOnce(70)  // read
        .mockResolvedValueOnce(10); // failed
      
      messageRepository.countUniqueContactsByTenant.mockResolvedValue(25);
    });

    it('should return complete statistics for the given period', async () => {
      // Act
      const result = await useCase.execute(tenantId, mockQuery);

      // Assert
      expect(result).toEqual({
        period: {
          startDate: new Date(mockQuery.startDate!),
          endDate: new Date(mockQuery.endDate!),
        },
        metrics: {
          totalMessagesSent: 100,
          totalMessagesReceived: 80,
          messagesByStatus: {
            sent: 90,
            delivered: 85,
            read: 70,
            failed: 10,
          },
          uniqueContacts: 25,
          conversationsStarted: 25,
          averageResponseTime: '2m 30s',
        },
      });
    });

    it('should use default date range when not provided', async () => {
      // Arrange
      const emptyQuery: GetStatisticsQueryDto = {};

      // Act
      await useCase.execute(tenantId, emptyQuery);

      // Assert
      expect(messageRepository.countByTenantAndDirection).toHaveBeenCalledWith(
        tenantId,
        'outbound',
        expect.any(Date),
        expect.any(Date)
      );
      
      // Verify that the date range is approximately 30 days
      const calls = messageRepository.countByTenantAndDirection.mock.calls;
      const startDate = calls[0][2] as Date;
      const endDate = calls[0][3] as Date;
      const daysDifference = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
      
      expect(daysDifference).toBeGreaterThanOrEqual(29);
      expect(daysDifference).toBeLessThanOrEqual(31);
    });

    it('should include phone number breakdown when phoneNumber is specified', async () => {
      // Arrange
      const queryWithPhoneNumber: GetStatisticsQueryDto = {
        ...mockQuery,
        phoneNumber: '+1234567890',
      };

      // Act
      const result = await useCase.execute(tenantId, queryWithPhoneNumber);

      // Assert
      expect(result.byPhoneNumber).toBeDefined();
      expect(result.byPhoneNumber).toHaveLength(1);
      expect(result.byPhoneNumber![0]).toEqual({
        phoneNumber: '+1234567890',
        messagesSent: 80, // 80% of totalMessagesSent (100)
        messagesReceived: 64, // 80% of totalMessagesReceived (80)
      });
    });

    it('should call repository methods with correct parameters', async () => {
      // Act
      await useCase.execute(tenantId, mockQuery);

      // Assert
      const expectedStartDate = new Date(mockQuery.startDate!);
      const expectedEndDate = new Date(mockQuery.endDate!);

      expect(messageRepository.countByTenantAndDirection).toHaveBeenCalledWith(
        tenantId, 'outbound', expectedStartDate, expectedEndDate
      );
      expect(messageRepository.countByTenantAndDirection).toHaveBeenCalledWith(
        tenantId, 'inbound', expectedStartDate, expectedEndDate
      );

      expect(messageRepository.countByTenantAndStatus).toHaveBeenCalledWith(
        tenantId, 'sent', expectedStartDate, expectedEndDate
      );
      expect(messageRepository.countByTenantAndStatus).toHaveBeenCalledWith(
        tenantId, 'delivered', expectedStartDate, expectedEndDate
      );
      expect(messageRepository.countByTenantAndStatus).toHaveBeenCalledWith(
        tenantId, 'read', expectedStartDate, expectedEndDate
      );
      expect(messageRepository.countByTenantAndStatus).toHaveBeenCalledWith(
        tenantId, 'failed', expectedStartDate, expectedEndDate
      );

      expect(messageRepository.countUniqueContactsByTenant).toHaveBeenCalledWith(
        tenantId, expectedStartDate, expectedEndDate
      );
    });

    it('should handle repository errors gracefully', async () => {
      // Arrange
      messageRepository.countByTenantAndDirection.mockReset();
      messageRepository.countByTenantAndDirection.mockRejectedValue(new Error('Database error'));

      // Act & Assert
      await expect(useCase.execute(tenantId, mockQuery)).rejects.toThrow('Database error');
    });

    it('should return zero values when no data exists', async () => {
      // Arrange - Reset all mocks and set new return values
      messageRepository.countByTenantAndDirection.mockReset();
      messageRepository.countByTenantAndStatus.mockReset();
      messageRepository.countUniqueContactsByTenant.mockReset();

      messageRepository.countByTenantAndDirection.mockResolvedValue(0);
      messageRepository.countByTenantAndStatus.mockResolvedValue(0);
      messageRepository.countUniqueContactsByTenant.mockResolvedValue(0);

      // Act
      const result = await useCase.execute(tenantId, mockQuery);

      // Assert
      expect(result.metrics.totalMessagesSent).toBe(0);
      expect(result.metrics.totalMessagesReceived).toBe(0);
      expect(result.metrics.messagesByStatus.sent).toBe(0);
      expect(result.metrics.uniqueContacts).toBe(0);
    });

    it('should calculate conversations started based on unique contacts', async () => {
      // Arrange
      messageRepository.countUniqueContactsByTenant.mockResolvedValue(15);

      // Act
      const result = await useCase.execute(tenantId, mockQuery);

      // Assert
      expect(result.metrics.conversationsStarted).toBe(15);
      expect(result.metrics.conversationsStarted).toBe(result.metrics.uniqueContacts);
    });
  });
});