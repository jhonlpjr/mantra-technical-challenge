import { BaseTenantEntity } from '../../../../shared/entities/base-tenant.entity';
import type { MessageStatus, MessageType } from '../../../../shared/types/common.types';
import { MessageContent } from '../value-objects/message-content.vo';

/**
 * Message Domain Entity
 * 
 * Core business entity representing WhatsApp messages in the system.
 * Implements Domain Driven Design principles:
 * - Rich domain model with business behavior
 * - Encapsulates state transitions and validation rules
 * - Immutable operations returning new instances
 * - Multi-tenant aware through BaseTenantEntity inheritance
 */
export class Message extends BaseTenantEntity {
  constructor(
    public readonly messageId: string, // WhatsApp message ID
    public readonly direction: 'inbound' | 'outbound',
    public readonly fromPhoneNumber: string,
    public readonly toPhoneNumber: string,
    public readonly type: MessageType,
    public readonly content: MessageContent,
    public readonly status: MessageStatus,
    public readonly timestamp: Date,
    public readonly whatsappAccountId: string,
    public readonly metadata?: {
      deliveredAt?: Date;
      readAt?: Date;
      failedReason?: string;
      retryCount?: number;
    }
  ) {
    super();
  }

  /**
   * Domain Factory Method for Outbound Messages
   * 
   * Creates messages initiated by the system to be sent to WhatsApp API.
   * Implements business rules:
   * - Initial status is 'queued' 
   * - messageId is empty until WhatsApp assigns it
   * - Multi-tenant isolation through tenantId
   * - Retry mechanism initialization
   */
  static createOutbound(
    fromPhoneNumber: string,
    toPhoneNumber: string,
    content: MessageContent,
    whatsappAccountId: string,
    tenantId: string
  ): Message {
    const message = new Message(
      '', // Will be set when sent to WhatsApp
      'outbound',
      fromPhoneNumber,
      toPhoneNumber,
      content.type,
      content,
      'queued',
      new Date(),
      whatsappAccountId,
      { retryCount: 0 }
    );
    
    // Multi-tenant support: Associate message with specific tenant
    (message as any).tenantId = tenantId;
    
    return message;
  }

  static createInbound(
    messageId: string,
    fromPhoneNumber: string,
    toPhoneNumber: string,
    content: MessageContent,
    whatsappAccountId: string,
    tenantId: string,
    timestamp?: Date
  ): Message {
    const message = new Message(
      messageId,
      'inbound',
      fromPhoneNumber,
      toPhoneNumber,
      content.type,
      content,
      'delivered',
      timestamp || new Date(),
      whatsappAccountId
    );
    
    // Set tenant ID for multi-tenant support
    (message as any).tenantId = tenantId;
    
    return message;
  }

  markAsSent(messageId: string): Message {
    if (this.direction !== 'outbound') {
      throw new Error('Only outbound messages can be marked as sent');
    }

    return new Message(
      messageId,
      this.direction,
      this.fromPhoneNumber,
      this.toPhoneNumber,
      this.type,
      this.content,
      'sent',
      this.timestamp,
      this.whatsappAccountId,
      this.metadata
    );
  }

  markAsDelivered(): Message {
    return new Message(
      this.messageId,
      this.direction,
      this.fromPhoneNumber,
      this.toPhoneNumber,
      this.type,
      this.content,
      'delivered',
      this.timestamp,
      this.whatsappAccountId,
      {
        ...this.metadata,
        deliveredAt: new Date()
      }
    );
  }

  markAsRead(): Message {
    return new Message(
      this.messageId,
      this.direction,
      this.fromPhoneNumber,
      this.toPhoneNumber,
      this.type,
      this.content,
      'read',
      this.timestamp,
      this.whatsappAccountId,
      {
        ...this.metadata,
        readAt: new Date()
      }
    );
  }

  markAsFailed(reason: string): Message {
    return new Message(
      this.messageId,
      this.direction,
      this.fromPhoneNumber,
      this.toPhoneNumber,
      this.type,
      this.content,
      'failed',
      this.timestamp,
      this.whatsappAccountId,
      {
        ...this.metadata,
        failedReason: reason,
        retryCount: (this.metadata?.retryCount || 0) + 1
      }
    );
  }

  canRetry(): boolean {
    return this.status === 'failed' && (this.metadata?.retryCount || 0) < 3;
  }

  isFromContact(phoneNumber: string): boolean {
    return this.direction === 'inbound' && this.fromPhoneNumber === phoneNumber;
  }

  isToContact(phoneNumber: string): boolean {
    return this.direction === 'outbound' && this.toPhoneNumber === phoneNumber;
  }
}