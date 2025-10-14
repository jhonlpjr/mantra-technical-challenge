import { Injectable, Inject } from '@nestjs/common';
import type { WhatsAppAccountRepository } from '../../domain/repositories/whatsapp-account.repository';
import type { MessageRepository } from '../../domain/repositories/message.repository';
import { Message } from '../../domain/entities/message.entity';
import { MessageContent } from '../../domain/value-objects/message-content.vo';

export interface WhatsAppWebhookEvent {
  object: string;
  entry: Array<{
    id: string;
    changes: Array<{
      value: {
        messaging_product: string;
        metadata: {
          display_phone_number: string;
          phone_number_id: string;
        };
        messages?: Array<{
          from: string;
          id: string;
          timestamp: string;
          type: string;
          text?: { body: string };
          template?: any;
          [key: string]: any;
        }>;
        statuses?: Array<{
          id: string;
          status: 'sent' | 'delivered' | 'read' | 'failed';
          timestamp: string;
          recipient_id: string;
          errors?: Array<{
            code: number;
            title: string;
            message: string;
          }>;
        }>;
      };
      field: string;
    }>;
  }>;
}

@Injectable()
export class ProcessWebhookUseCase {
  constructor(
    @Inject('WhatsAppAccountRepository')
    private readonly whatsAppAccountRepository: WhatsAppAccountRepository,
    @Inject('MessageRepository')
    private readonly messageRepository: MessageRepository,
  ) {}

  async execute(webhookEvent: WhatsAppWebhookEvent): Promise<void> {
    if (webhookEvent.object !== 'whatsapp_business_account') {
      return; // Not a WhatsApp event
    }

    for (const entry of webhookEvent.entry) {
      for (const change of entry.changes) {
        if (change.field === 'messages') {
          await this.processMessagesChange(change.value);
        }
      }
    }
  }

  private async processMessagesChange(value: any): Promise<void> {
    const { metadata, messages, statuses } = value;
    const phoneNumberId = metadata.phone_number_id;

    // Find WhatsApp account by phone number ID
    const whatsAppAccount = await this.whatsAppAccountRepository.findByPhoneNumberId(phoneNumberId);
    if (!whatsAppAccount) {
      console.warn(`WhatsApp account not found for phone number ID: ${phoneNumberId}`);
      return;
    }

    // Process incoming messages
    if (messages && messages.length > 0) {
      await this.processIncomingMessages(messages, whatsAppAccount);
    }

    // Process message status updates
    if (statuses && statuses.length > 0) {
      await this.processMessageStatuses(statuses);
    }
  }

  private async processIncomingMessages(
    messages: any[],
    whatsAppAccount: any
  ): Promise<void> {
    for (const messageData of messages) {
      try {
        let messageContent: MessageContent;

        // Parse message content based on type
        if (messageData.type === 'text' && messageData.text) {
          messageContent = MessageContent.createText(messageData.text.body);
        } else {
          // For now, treat non-text messages as text with type info
          messageContent = MessageContent.createText(
            `[${messageData.type.toUpperCase()}] Message received`
          );
        }

        // Create inbound message
        const message = Message.createInbound(
          messageData.id,
          messageData.from,
          whatsAppAccount.phoneNumber,
          messageContent,
          whatsAppAccount.id,
          whatsAppAccount.tenantId,
          new Date(parseInt(messageData.timestamp) * 1000)
        );

        // Save message
        await this.messageRepository.save(message);

        // Forward to tenant webhook if configured
        if (whatsAppAccount.hasWebhook()) {
          await this.forwardToTenantWebhook(whatsAppAccount.webhookUrl, message);
        }

      } catch (error) {
        console.error(`Error processing incoming message ${messageData.id}:`, error);
      }
    }
  }

  private async processMessageStatuses(statuses: any[]): Promise<void> {
    for (const statusData of statuses) {
      try {
        const message = await this.messageRepository.findByMessageId(statusData.id);
        if (!message) {
          continue; // Message not found, might be from another system
        }

        let updatedMessage: Message;

        switch (statusData.status) {
          case 'sent':
            updatedMessage = message.markAsSent(statusData.id);
            break;
          case 'delivered':
            updatedMessage = message.markAsDelivered();
            break;
          case 'read':
            updatedMessage = message.markAsRead();
            break;
          case 'failed':
            const errorMessage = statusData.errors?.[0]?.message || 'Unknown error';
            updatedMessage = message.markAsFailed(errorMessage);
            break;
          default:
            continue; // Unknown status
        }

        await this.messageRepository.updateByMessageId(statusData.id, updatedMessage);

      } catch (error) {
        console.error(`Error processing message status ${statusData.id}:`, error);
      }
    }
  }

  private async forwardToTenantWebhook(webhookUrl: string, message: Message): Promise<void> {
    try {
      // In a real implementation, you would make an HTTP request to the webhook URL
      // For now, just log it
      console.log(`Forwarding message to tenant webhook: ${webhookUrl}`, {
        messageId: message.messageId,
        from: message.fromPhoneNumber,
        to: message.toPhoneNumber,
        type: message.type,
        timestamp: message.timestamp
      });
    } catch (error) {
      console.error(`Error forwarding to tenant webhook ${webhookUrl}:`, error);
    }
  }
}