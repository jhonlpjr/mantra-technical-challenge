import { Test, TestingModule } from '@nestjs/testing';
import { CreateTenantUseCase } from '../../../../src/contexts/tenant-management/application/use-cases/create-tenant.use-case';
import { TenantRepository } from '../../../../src/contexts/tenant-management/application/ports/repositories/tenant.repository';
import { Tenant } from '../../../../src/contexts/tenant-management/domain/entities/tenant.entity';
import { CreateTenantDto } from '../../../../src/contexts/tenant-management/presentation/api/dto/create-tenant.dto';
import { DomainException } from '../../../../src/shared/exceptions/domain.exceptions';

describe('CreateTenantUseCase', () => {
  let useCase: CreateTenantUseCase;
  let tenantRepository: jest.Mocked<TenantRepository>;

  const mockTenantRepository = {
    findByEmail: jest.fn(),
    save: jest.fn(),
    findById: jest.fn(),
    findAll: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateTenantUseCase,
        {
          provide: 'TenantRepository',
          useValue: mockTenantRepository,
        },
      ],
    }).compile();

    useCase = module.get<CreateTenantUseCase>(CreateTenantUseCase);
    tenantRepository = module.get('TenantRepository');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('execute', () => {
    const validCreateTenantDto: CreateTenantDto = {
      name: 'Test Tenant',
      email: 'test@example.com',
      companyName: 'Test Company',
      industry: 'Technology',
      timezone: 'UTC',
    };

    it('should successfully create a new tenant', async () => {
      // Arrange
      const expectedTenant = new Tenant(
        validCreateTenantDto.name,
        validCreateTenantDto.email,
        'active',
        {
          companyName: validCreateTenantDto.companyName,
          industry: validCreateTenantDto.industry,
          timezone: validCreateTenantDto.timezone
        }
      );

      tenantRepository.findByEmail.mockResolvedValue(null);
      tenantRepository.save.mockResolvedValue(expectedTenant);

      // Act
      const result = await useCase.execute(validCreateTenantDto);

      // Assert
      expect(tenantRepository.findByEmail).toHaveBeenCalledWith(validCreateTenantDto.email);
      expect(tenantRepository.save).toHaveBeenCalledWith(expect.any(Tenant));
      expect(result).toEqual(expectedTenant);
    });

    it('should throw DomainException when tenant with email already exists', async () => {
      // Arrange
      const existingTenant = new Tenant('Existing', 'test@example.com', 'active');
      tenantRepository.findByEmail.mockResolvedValue(existingTenant);

      // Act & Assert
      await expect(useCase.execute(validCreateTenantDto)).rejects.toThrow(DomainException);
      expect(tenantRepository.findByEmail).toHaveBeenCalledWith(validCreateTenantDto.email);
      expect(tenantRepository.save).not.toHaveBeenCalled();
    });

    it('should call Tenant.create with correct parameters', async () => {
      // Arrange
      const createSpy = jest.spyOn(Tenant, 'create');
      const mockTenant = new Tenant('Test', 'test@example.com', 'active');
      tenantRepository.findByEmail.mockResolvedValue(null);
      tenantRepository.save.mockResolvedValue(mockTenant);

      // Act
      await useCase.execute(validCreateTenantDto);

      // Assert
      expect(createSpy).toHaveBeenCalledWith(
        validCreateTenantDto.name,
        validCreateTenantDto.email,
        validCreateTenantDto.companyName,
        validCreateTenantDto.industry,
        validCreateTenantDto.timezone
      );
    });

    it('should handle repository errors gracefully', async () => {
      // Arrange
      tenantRepository.findByEmail.mockRejectedValue(new Error('Database error'));

      // Act & Assert
      await expect(useCase.execute(validCreateTenantDto)).rejects.toThrow('Database error');
    });
  });
});