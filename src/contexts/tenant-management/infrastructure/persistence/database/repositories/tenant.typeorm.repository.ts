import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { TenantRepository } from '../../../../application/ports/repositories/tenant.repository';
import { Tenant } from '../../../../domain/entities/tenant.entity';
import { TenantTypeOrmEntity } from '../entities/tenant.typeorm.entity';

@Injectable()
export class TenantTypeOrmRepository implements TenantRepository {
  constructor(
    @InjectRepository(TenantTypeOrmEntity)
    private readonly repository: Repository<TenantTypeOrmEntity>,
  ) {}

  async findById(id: string): Promise<Tenant | null> {
    const entity = await this.repository.findOne({ where: { id } });
    return entity ? this.toDomain(entity) : null;
  }

  async findByEmail(email: string): Promise<Tenant | null> {
    const entity = await this.repository.findOne({ where: { email } });
    return entity ? this.toDomain(entity) : null;
  }

  async findAll(): Promise<Tenant[]> {
    const entities = await this.repository.find();
    return entities.map(entity => this.toDomain(entity));
  }

  async save(tenant: Tenant): Promise<Tenant> {
    const entity = this.toEntity(tenant);
    
    // If it's a new tenant (no id), create it first to get the id, then set tenantId
    if (!(tenant as any).id) {
      const savedEntity = await this.repository.save(entity);
      savedEntity.tenantId = savedEntity.id; // For tenants, tenantId equals id
      const finalEntity = await this.repository.save(savedEntity);
      return this.toDomain(finalEntity);
    } else {
      const savedEntity = await this.repository.save(entity);
      return this.toDomain(savedEntity);
    }
  }

  async update(id: string, tenant: Partial<Tenant>): Promise<Tenant> {
    await this.repository.update(id, tenant as any);
    const updatedEntity = await this.repository.findOne({ where: { id } });
    
    if (!updatedEntity) {
      throw new Error(`Tenant with ID ${id} not found after update`);
    }
    
    return this.toDomain(updatedEntity);
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }

  private toDomain(entity: TenantTypeOrmEntity): Tenant {
    const tenant = new Tenant(
      entity.name,
      entity.email,
      entity.status,
      entity.metadata
    );
    
    // Set base properties
    (tenant as any).id = entity.id;
    (tenant as any).tenantId = entity.tenantId;
    (tenant as any).createdAt = entity.createdAt;
    (tenant as any).updatedAt = entity.updatedAt;
    
    return tenant;
  }

  private toEntity(tenant: Tenant): Partial<TenantTypeOrmEntity> {
    return {
      name: tenant.name,
      email: tenant.email,
      status: tenant.status,
      metadata: tenant.metadata,
      // tenantId will be set by interceptor for consistency
      tenantId: (tenant as any).tenantId,
    };
  }
}