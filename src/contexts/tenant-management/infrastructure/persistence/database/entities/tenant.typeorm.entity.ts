import { Entity, Column } from 'typeorm';
import { BaseTenantEntity } from '../../../../../../shared/entities/base-tenant.entity';
import type { TenantStatus } from '../../../../../../shared/types/common.types';

@Entity('tenants')
export class TenantTypeOrmEntity extends BaseTenantEntity {
  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  @Column({
    type: 'enum',
    enum: ['active', 'inactive', 'suspended'],
    default: 'active'
  })
  status: TenantStatus;

  @Column({ type: 'jsonb', nullable: true })
  metadata: {
    companyName?: string;
    industry?: string;
    timezone?: string;
  };
}