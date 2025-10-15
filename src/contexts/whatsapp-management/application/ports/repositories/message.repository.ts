import { Message } from '../../../domain/entities/message.entity';
import type { PaginationOptions, PaginationResult } from '../../../../../shared/types/common.types';

export interface MessageRepository {
  findById(id: string): Promise<Message | null>;
  findByMessageId(messageId: string): Promise<Message | null>;
  findByTenant(
    tenantId: string, 
    options?: PaginationOptions & {
      fromPhoneNumber?: string;
      toPhoneNumber?: string;
      startDate?: Date;
      endDate?: Date;
      status?: string;
    }
  ): Promise<PaginationResult<Message>>;
  findConversation(
    tenantId: string,
    phoneNumber: string,
    options?: PaginationOptions
  ): Promise<PaginationResult<Message>>;
  save(message: Message): Promise<Message>;
  update(id: string, message: Partial<Message>): Promise<Message>;
  updateByMessageId(messageId: string, updates: Partial<Message>): Promise<Message>;
  delete(id: string): Promise<void>;
  
  // Statistics methods
  countByTenantAndStatus(
    tenantId: string, 
    status: string,
    startDate?: Date,
    endDate?: Date
  ): Promise<number>;
  countByTenantAndDirection(
    tenantId: string, 
    direction: 'inbound' | 'outbound',
    startDate?: Date,
    endDate?: Date
  ): Promise<number>;
  countUniqueContactsByTenant(
    tenantId: string,
    startDate?: Date,
    endDate?: Date
  ): Promise<number>;
}