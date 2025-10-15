import { WhatsAppAccount } from '../../../domain/entities/whatsapp-account.entity';

export interface WhatsAppAccountRepository {
  findById(id: string): Promise<WhatsAppAccount | null>;
  findByPhoneNumber(phoneNumber: string): Promise<WhatsAppAccount | null>;
  findByPhoneNumberId(phoneNumberId: string): Promise<WhatsAppAccount | null>;
  findByTenant(tenantId: string): Promise<WhatsAppAccount[]>;
  findByIdAndTenant(id: string, tenantId: string): Promise<WhatsAppAccount | null>;
  save(account: WhatsAppAccount): Promise<WhatsAppAccount>;
  update(id: string, account: Partial<WhatsAppAccount>): Promise<WhatsAppAccount>;
  delete(id: string): Promise<void>;
}