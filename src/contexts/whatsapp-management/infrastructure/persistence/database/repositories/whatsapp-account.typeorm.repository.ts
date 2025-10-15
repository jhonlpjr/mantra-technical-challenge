import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { WhatsAppAccountRepository } from '../../../../application/ports/repositories/whatsapp-account.repository';
import { WhatsAppAccount } from '../../../../domain/entities/whatsapp-account.entity';
import { WhatsAppAccountTypeOrmEntity } from '../entities/whatsapp-account.typeorm.entity';

@Injectable()
export class WhatsAppAccountTypeOrmRepository implements WhatsAppAccountRepository {
  constructor(
    @InjectRepository(WhatsAppAccountTypeOrmEntity)
    private readonly repository: Repository<WhatsAppAccountTypeOrmEntity>,
  ) {}

  async findById(id: string): Promise<WhatsAppAccount | null> {
    const entity = await this.repository.findOne({ where: { id } });
    return entity ? this.toDomain(entity) : null;
  }

  async findByPhoneNumber(phoneNumber: string): Promise<WhatsAppAccount | null> {
    const entity = await this.repository.findOne({ where: { phoneNumber } });
    return entity ? this.toDomain(entity) : null;
  }

  async findByPhoneNumberId(phoneNumberId: string): Promise<WhatsAppAccount | null> {
    const entity = await this.repository.findOne({ where: { phoneNumberId } });
    return entity ? this.toDomain(entity) : null;
  }

  async findByTenant(tenantId: string): Promise<WhatsAppAccount[]> {
    const entities = await this.repository.find({ where: { tenantId } });
    return entities.map(entity => this.toDomain(entity));
  }

  async findByIdAndTenant(id: string, tenantId: string): Promise<WhatsAppAccount | null> {
    const entity = await this.repository.findOne({ where: { id, tenantId } });
    return entity ? this.toDomain(entity) : null;
  }

  async save(account: WhatsAppAccount): Promise<WhatsAppAccount> {
    const entity = this.toEntity(account);
    const savedEntity = await this.repository.save(entity);
    return this.toDomain(savedEntity);
  }

  async update(id: string, account: Partial<WhatsAppAccount>): Promise<WhatsAppAccount> {
    await this.repository.update(id, account as any);
    const updatedEntity = await this.repository.findOne({ where: { id } });
    
    if (!updatedEntity) {
      throw new Error(`WhatsApp account with ID ${id} not found after update`);
    }
    
    return this.toDomain(updatedEntity);
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }

  private toDomain(entity: WhatsAppAccountTypeOrmEntity): WhatsAppAccount {
    const account = new WhatsAppAccount(
      entity.phoneNumber,
      entity.phoneNumberId,
      entity.businessAccountId,
      entity.displayName,
      entity.accessToken,
      entity.status,
      entity.webhookUrl,
      entity.webhookSecret,
      entity.metadata
    );
    
    // Set base properties
    (account as any).id = entity.id;
    (account as any).tenantId = entity.tenantId;
    (account as any).createdAt = entity.createdAt;
    (account as any).updatedAt = entity.updatedAt;
    
    return account;
  }

  private toEntity(account: WhatsAppAccount): Partial<WhatsAppAccountTypeOrmEntity> {
    return {
      phoneNumber: account.phoneNumber,
      phoneNumberId: account.phoneNumberId,
      businessAccountId: account.businessAccountId,
      displayName: account.displayName,
      accessToken: account.accessToken,
      status: account.status,
      webhookUrl: account.webhookUrl,
      webhookSecret: account.webhookSecret,
      metadata: account.metadata,
      tenantId: (account as any).tenantId,
    };
  }
}