import { Entity, Column, Index, ManyToOne, JoinColumn } from 'typeorm';
import { BaseTenantEntity } from '../../../../../../shared/entities/base-tenant.entity';
import { WhatsAppAccountTypeOrmEntity } from './whatsapp-account.typeorm.entity';
import type { MessageStatus, MessageType } from '../../../../../../shared/types/common.types';

@Entity('messages')
@Index(['tenantId', 'timestamp'])
@Index(['tenantId', 'fromPhoneNumber'])
@Index(['tenantId', 'toPhoneNumber'])
@Index(['messageId'], { unique: true, where: '"messageId" IS NOT NULL' })
export class MessageTypeOrmEntity extends BaseTenantEntity {
  @Column({ type: 'varchar', length: 100, nullable: true })
  messageId?: string; // WhatsApp message ID (null for queued messages)

  @Column({
    type: 'enum',
    enum: ['inbound', 'outbound']
  })
  direction: 'inbound' | 'outbound';

  @Column({ type: 'varchar', length: 20 })
  fromPhoneNumber: string;

  @Column({ type: 'varchar', length: 20 })
  toPhoneNumber: string;

  @Column({
    type: 'enum',
    enum: ['text', 'template', 'media']
  })
  type: MessageType;

  @Column({ type: 'jsonb' })
  content: {
    type: 'text' | 'template' | 'media';
    data: any;
  };

  @Column({
    type: 'enum',
    enum: ['queued', 'sent', 'delivered', 'read', 'failed']
  })
  status: MessageStatus;

  @Column({ type: 'timestamptz' })
  timestamp: Date;

  @Column({ type: 'uuid' })
  whatsappAccountId: string;

  @Column({ type: 'jsonb', nullable: true })
  metadata?: {
    deliveredAt?: Date;
    readAt?: Date;
    failedReason?: string;
    retryCount?: number;
  };

  @ManyToOne(() => WhatsAppAccountTypeOrmEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'whatsapp_account_id' })
  whatsappAccount?: WhatsAppAccountTypeOrmEntity;
}