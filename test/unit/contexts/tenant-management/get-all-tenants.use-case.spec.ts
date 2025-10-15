import { Test, TestingModule } from '@nestjs/testing';
import { GetAllTenantsUseCase } from '../../../../src/contexts/tenant-management/application/use-cases/get-tenant.use-case';
import { TenantRepository } from '../../../../src/contexts/tenant-management/application/ports/repositories/tenant.repository';
import { Tenant } from '../../../../src/contexts/tenant-management/domain/entities/tenant.entity';

describe('GetAllTenantsUseCase', () => {
  let useCase: GetAllTenantsUseCase;
  let tenantRepository: jest.Mocked<TenantRepository>;

  const mockTenantRepository = {
    findById: jest.fn(),
    findByName: jest.fn(),
    findAll: jest.fn(),
    save: jest.fn(),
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
    it('should return all tenants successfully', async () => {
      // Arrange
      const mockTenants = [
        {
          id: '1',
          name: 'Tenant 1',
          email: 'tenant1@example.com',
          status: 'active',
          createdAt: new Date('2024-01-01'),
          updatedAt: new Date('2024-01-01')
        },
        {
          id: '2',
          name: 'Tenant 2',
          email: 'tenant2@example.com',
          status: 'active',
          createdAt: new Date('2024-01-02'),
          updatedAt: new Date('2024-01-02')
        }
      ] as Tenant[];

      tenantRepository.findAll.mockResolvedValue(mockTenants);

      // Act
      const result = await useCase.execute();

      // Assert
      expect(tenantRepository.findAll).toHaveBeenCalledTimes(1);
      expect(result).toEqual(mockTenants);
      expect(result).toHaveLength(2);
      expect(result[0].name).toBe('Tenant 1');
      expect(result[1].name).toBe('Tenant 2');
    });

    it('should return empty array when no tenants exist', async () => {
      // Arrange
      tenantRepository.findAll.mockResolvedValue([]);

      // Act
      const result = await useCase.execute();

      // Assert
      expect(tenantRepository.findAll).toHaveBeenCalledTimes(1);
      expect(result).toEqual([]);
      expect(result).toHaveLength(0);
    });

    it('should handle repository errors', async () => {
      // Arrange
      const repositoryError = new Error('Database connection failed');
      tenantRepository.findAll.mockRejectedValue(repositoryError);

      // Act & Assert
      await expect(useCase.execute()).rejects.toThrow('Database connection failed');
      expect(tenantRepository.findAll).toHaveBeenCalledTimes(1);
    });

    it('should return tenants with different statuses', async () => {
      // Arrange
      const mockTenants = [
        {
          id: '1',
          name: 'Active Tenant',
          email: 'active@example.com',
          status: 'active',
          createdAt: new Date('2024-01-01'),
          updatedAt: new Date('2024-01-01')
        },
        {
          id: '2',
          name: 'Inactive Tenant',
          email: 'inactive@example.com',
          status: 'inactive',
          createdAt: new Date('2024-01-02'),
          updatedAt: new Date('2024-01-02')
        }
      ] as Tenant[];

      tenantRepository.findAll.mockResolvedValue(mockTenants);

      // Act
      const result = await useCase.execute();

      // Assert
      expect(result).toHaveLength(2);
      expect(result.find(t => t.status === 'active')).toBeDefined();
      expect(result.find(t => t.status === 'inactive')).toBeDefined();
    });

    it('should maintain tenant data integrity', async () => {
      // Arrange
      const mockTenant = {
        id: 'tenant-123',
        name: 'Test Tenant',
        email: 'test@tenant.com',
        status: 'active',
        createdAt: new Date('2024-01-01T10:00:00Z'),
        updatedAt: new Date('2024-01-15T15:30:00Z')
      } as Tenant;

      tenantRepository.findAll.mockResolvedValue([mockTenant]);

      // Act
      const result = await useCase.execute();

      // Assert
      expect(result[0]).toMatchObject({
        id: 'tenant-123',
        name: 'Test Tenant',
        email: 'test@tenant.com',
        status: 'active',
        createdAt: new Date('2024-01-01T10:00:00Z'),
        updatedAt: new Date('2024-01-15T15:30:00Z')
      });
    });
  });
});