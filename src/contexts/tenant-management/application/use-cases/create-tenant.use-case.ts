import { Injectable, Inject } from '@nestjs/common';
import type { TenantRepository } from '../ports/repositories/tenant.repository';
import { Tenant } from '../../domain/entities/tenant.entity';
import { CreateTenantDto } from '../../presentation/api/dto/create-tenant.dto';
import { 
  DomainException,
  TenantNotFoundException 
} from '../../../../shared/exceptions/domain.exceptions';

@Injectable()
export class CreateTenantUseCase {
  constructor(
    @Inject('TenantRepository') 
    private readonly tenantRepository: TenantRepository
  ) {}

  async execute(createTenantDto: CreateTenantDto): Promise<Tenant> {
    const { name, email, companyName, industry, timezone } = createTenantDto;

    // Check if tenant with email already exists
    const existingTenant = await this.tenantRepository.findByEmail(email);
    if (existingTenant) {
      throw new DomainException(
        `Tenant with email ${email} already exists`,
        'TENANT_ALREADY_EXISTS',
        409
      );
    }

    // Create new tenant
    const tenant = Tenant.create(name, email, companyName, industry, timezone);
    
    return await this.tenantRepository.save(tenant);
  }
}