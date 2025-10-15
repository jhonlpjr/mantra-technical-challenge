import { Test, TestingModule } from '@nestjs/testing';
import { GetTenantUseCase, GetAllTenantsUseCase } from '../../../../src/contexts/tenant-management/application/use-cases/get-tenant.use-case';
import { TenantRepository } from '../../../../src/contexts/tenant-management/application/ports/repositories/tenant.repository';
import { Tenant } from '../../../../src/contexts/tenant-management/domain/entities/tenant.entity';
import { TenantNotFoundException } from '../../../../src/shared/exceptions/domain.exceptions';

describe('GetTenantUseCase', () => {
  let useCase: GetTenantUseCase;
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
        GetTenantUseCase,
        {
          provide: 'TenantRepository',
          useValue: mockTenantRepository,
        },
      ],
    }).compile();

    useCase = module.get<GetTenantUseCase>(GetTenantUseCase);
    tenantRepository = module.get('TenantRepository');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('execute', () => {
    const tenantId = 'tenant-123';

    it('should return tenant when found', async () => {
      // Arrange
      const expectedTenant = new Tenant('Test Tenant', 'test@example.com', 'active');
      tenantRepository.findById.mockResolvedValue(expectedTenant);

      // Act
      const result = await useCase.execute(tenantId);

      // Assert
      expect(tenantRepository.findById).toHaveBeenCalledWith(tenantId);
      expect(result).toEqual(expectedTenant);
    });

    it('should throw TenantNotFoundException when tenant not found', async () => {
      // Arrange
      tenantRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(useCase.execute(tenantId)).rejects.toThrow(TenantNotFoundException);
      expect(tenantRepository.findById).toHaveBeenCalledWith(tenantId);
    });

    it('should handle repository errors', async () => {
      // Arrange
      tenantRepository.findById.mockRejectedValue(new Error('Database error'));

      // Act & Assert
      await expect(useCase.execute(tenantId)).rejects.toThrow('Database error');
    });
  });
});

describe('GetAllTenantsUseCase', () => {
  let useCase: GetAllTenantsUseCase;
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
        GetAllTenantsUseCase,
        {
          provide: 'TenantRepository',
          useValue: mockTenantRepository,
        },
      ],
    }).compile();

    useCase = module.get<GetAllTenantsUseCase>(GetAllTenantsUseCase);
    tenantRepository = module.get('TenantRepository');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('execute', () => {
    it('should return all tenants', async () => {
      // Arrange
      const expectedTenants = [
        new Tenant('Tenant 1', 'tenant1@example.com', 'active'),
        new Tenant('Tenant 2', 'tenant2@example.com', 'active'),
      ];
      tenantRepository.findAll.mockResolvedValue(expectedTenants);

      // Act
      const result = await useCase.execute();

      // Assert
      expect(tenantRepository.findAll).toHaveBeenCalled();
      expect(result).toEqual(expectedTenants);
    });

    it('should return empty array when no tenants exist', async () => {
      // Arrange
      tenantRepository.findAll.mockResolvedValue([]);

      // Act
      const result = await useCase.execute();

      // Assert
      expect(result).toEqual([]);
    });

    it('should handle repository errors', async () => {
      // Arrange
      tenantRepository.findAll.mockRejectedValue(new Error('Database error'));

      // Act & Assert
      await expect(useCase.execute()).rejects.toThrow('Database error');
    });
  });
});