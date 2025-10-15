import { Test, TestingModule } from '@nestjs/testing';
import { UpdateTenantUseCase } from '../../../../src/contexts/tenant-management/application/use-cases/update-tenant.use-case';
import { TenantRepository } from '../../../../src/contexts/tenant-management/application/ports/repositories/tenant.repository';
import { Tenant } from '../../../../src/contexts/tenant-management/domain/entities/tenant.entity';
import { UpdateTenantDto } from '../../../../src/contexts/tenant-management/presentation/api/dto/update-tenant.dto';
import { TenantNotFoundException } from '../../../../src/shared/exceptions/domain.exceptions';

describe('UpdateTenantUseCase', () => {
  let useCase: UpdateTenantUseCase;
  let tenantRepository: jest.Mocked<TenantRepository>;

  const mockTenantRepository = {
    findById: jest.fn(),
    findByEmail: jest.fn(),
    save: jest.fn(),
    findAll: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UpdateTenantUseCase,
        {
          provide: 'TenantRepository',
          useValue: mockTenantRepository,
        },
      ],
    }).compile();

    useCase = module.get<UpdateTenantUseCase>(UpdateTenantUseCase);
    tenantRepository = module.get('TenantRepository');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('execute', () => {
    const tenantId = 'tenant-123';
    const updateTenantDto: UpdateTenantDto = {
      name: 'Updated Tenant Name',
      companyName: 'Updated Company',
    };

    it('should successfully update an existing tenant', async () => {
      // Arrange
      const existingTenant = new Tenant('Old Name', 'test@example.com', 'active');
      const updatedTenant = new Tenant('Updated Tenant Name', 'test@example.com', 'active');

      tenantRepository.findById.mockResolvedValue(existingTenant);
      tenantRepository.update.mockResolvedValue(updatedTenant);

      // Act
      const result = await useCase.execute(tenantId, updateTenantDto);

      // Assert
      expect(tenantRepository.findById).toHaveBeenCalledWith(tenantId);
      expect(tenantRepository.update).toHaveBeenCalledWith(tenantId, updateTenantDto);
      expect(result).toEqual(updatedTenant);
    });

    it('should throw TenantNotFoundException when tenant does not exist', async () => {
      // Arrange
      tenantRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(useCase.execute(tenantId, updateTenantDto)).rejects.toThrow(TenantNotFoundException);
      expect(tenantRepository.findById).toHaveBeenCalledWith(tenantId);
      expect(tenantRepository.update).not.toHaveBeenCalled();
    });

    it('should handle repository errors during find', async () => {
      // Arrange
      tenantRepository.findById.mockRejectedValue(new Error('Database error'));

      // Act & Assert
      await expect(useCase.execute(tenantId, updateTenantDto)).rejects.toThrow('Database error');
    });

    it('should handle repository errors during update', async () => {
      // Arrange
      const existingTenant = new Tenant('Old Name', 'test@example.com', 'active');
      tenantRepository.findById.mockResolvedValue(existingTenant);
      tenantRepository.update.mockRejectedValue(new Error('Update failed'));

      // Act & Assert
      await expect(useCase.execute(tenantId, updateTenantDto)).rejects.toThrow('Update failed');
    });

    it('should call repository methods with correct parameters', async () => {
      // Arrange
      const existingTenant = new Tenant('Old Name', 'test@example.com', 'active');
      const updatedTenant = new Tenant('Updated Name', 'test@example.com', 'active');

      tenantRepository.findById.mockResolvedValue(existingTenant);
      tenantRepository.update.mockResolvedValue(updatedTenant);

      // Act
      await useCase.execute(tenantId, updateTenantDto);

      // Assert
      expect(tenantRepository.findById).toHaveBeenCalledTimes(1);
      expect(tenantRepository.findById).toHaveBeenCalledWith(tenantId);
      expect(tenantRepository.update).toHaveBeenCalledTimes(1);
      expect(tenantRepository.update).toHaveBeenCalledWith(tenantId, updateTenantDto);
    });
  });
});