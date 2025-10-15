import { Entity, Column, Index } from 'typeorm';
import { BaseTenantEntity } from '../../../../../../shared/entities/base-tenant.entity';
import type { TenantStatus } from '../../../../../../shared/types/common.types';

@Entity('whatsapp_accounts')
@Index(['tenantId', 'phoneNumber'], { unique: true })
@Index(['phoneNumberId'], { unique: true })
export class WhatsAppAccountTypeOrmEntity extends BaseTenantEntity {
  @Column({ type: 'varchar', length: 20 })
  phoneNumber: string;

  @Column({ type: 'varchar', length: 50, unique: true })
  phoneNumberId: string;

  @Column({ type: 'varchar', length: 50 })
  businessAccountId: string;

  @Column({ type: 'varchar', length: 255 })
  displayName: string;

  @Column({ type: 'text' })
  accessToken: string; // In production, this should be encrypted

  @Column({
    type: 'enum',
    enum: ['active', 'inactive', 'suspended'],
    default: 'active'
  })
  status: TenantStatus;

  @Column({ type: 'varchar', length: 500, nullable: true })
  webhookUrl?: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  webhookSecret?: string;

  @Column({ type: 'jsonb', nullable: true })
  metadata?: {
    companyName?: string;
    industry?: string;
    timezone?: string;
  };
}