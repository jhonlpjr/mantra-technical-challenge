import { Injectable, Inject } from '@nestjs/common';
import type { TenantRepository } from '../ports/repositories/tenant.repository';
import { Tenant } from '../../domain/entities/tenant.entity';
import { UpdateTenantDto } from '../../presentation/api/dto/update-tenant.dto';
import { TenantNotFoundException } from '../../../../shared/exceptions/domain.exceptions';

@Injectable()
export class UpdateTenantUseCase {
  constructor(
    @Inject('TenantRepository') 
    private readonly tenantRepository: TenantRepository
  ) {}

  async execute(tenantId: string, updateTenantDto: UpdateTenantDto): Promise<Tenant> {
    const existingTenant = await this.tenantRepository.findById(tenantId);
    
    if (!existingTenant) {
      throw new TenantNotFoundException(tenantId);
    }

    // Update tenant properties
    const updatedTenant = await this.tenantRepository.update(tenantId, updateTenantDto);
    
    return updatedTenant;
  }
}