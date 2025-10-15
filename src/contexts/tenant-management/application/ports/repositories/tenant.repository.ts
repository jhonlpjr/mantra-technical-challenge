import { Tenant } from '../../../domain/entities/tenant.entity';

export interface TenantRepository {
  findById(id: string): Promise<Tenant | null>;
  findByEmail(email: string): Promise<Tenant | null>;
  findAll(): Promise<Tenant[]>;
  save(tenant: Tenant): Promise<Tenant>;
  update(id: string, tenant: Partial<Tenant>): Promise<Tenant>;
  delete(id: string): Promise<void>;
}