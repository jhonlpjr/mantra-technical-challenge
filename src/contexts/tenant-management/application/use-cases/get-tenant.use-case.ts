import { Injectable, Inject } from '@nestjs/common';
import type { TenantRepository } from '../../domain/repositories/tenant.repository';
import { Tenant } from '../../domain/entities/tenant.entity';
import { TenantNotFoundException } from '../../../../shared/exceptions/domain.exceptions';

@Injectable()
export class GetTenantUseCase {
  constructor(
    @Inject('TenantRepository') 
    private readonly tenantRepository: TenantRepository
  ) {}

  async execute(tenantId: string): Promise<Tenant> {
    const tenant = await this.tenantRepository.findById(tenantId);
    
    if (!tenant) {
      throw new TenantNotFoundException(tenantId);
    }

    return tenant;
  }
}

@Injectable()
export class GetAllTenantsUseCase {
  constructor(
    @Inject('TenantRepository') 
    private readonly tenantRepository: TenantRepository
  ) {}

  async execute(): Promise<Tenant[]> {
    return await this.tenantRepository.findAll();
  }
}