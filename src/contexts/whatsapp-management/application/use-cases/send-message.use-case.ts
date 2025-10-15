import { Injectable, Inject } from '@nestjs/common';
import type { WhatsAppAccountRepository } from '../ports/repositories/whatsapp-account.repository';
import type { MessageRepository } from '../ports/repositories/message.repository';
import type { WhatsAppApiService } from '../ports/services/whatsapp-api.service';
import { WhatsAppAccount } from '../../domain/entities/whatsapp-account.entity';
import { Message } from '../../domain/entities/message.entity';
import { MessageContent } from '../../domain/value-objects/message-content.vo';
import { SendMessageDto } from '../../presentation/api/dto/send-message.dto';
import { 
  TenantNotFoundException,
  InvalidPhoneNumberException 
} from '../../../../shared/exceptions/domain.exceptions';

/**
 * Send Message Use Case
 * 
 * Core business logic for sending WhatsApp messages following Clean Architecture principles.
 * This use case orchestrates domain entities, validates business rules, and coordinates
 * with external services through defined interfaces (ports).
 */
@Injectable()
export class SendMessageUseCase {
  constructor(
    // Dependency Injection using interface tokens (Hexagonal Architecture)
    // This enables easy testing and implementation swapping
    @Inject('WhatsAppAccountRepository')
    private readonly whatsAppAccountRepository: WhatsAppAccountRepository,
    @Inject('MessageRepository')
    private readonly messageRepository: MessageRepository,
    @Inject('WhatsAppApiService')
    private readonly whatsAppApiService: WhatsAppApiService,
  ) {}

  async execute(
    tenantId: string,
    sendMessageDto: SendMessageDto
  ): Promise<Message> {
    const { from, to, type, content, template } = sendMessageDto;

    // Business Rule Validation: Multi-tenant isolation
    // Ensures WhatsApp account belongs to the requesting tenant
    const whatsAppAccount = await this.whatsAppAccountRepository.findByPhoneNumber(from);
    if (!whatsAppAccount || whatsAppAccount.tenantId !== tenantId) {
      throw new TenantNotFoundException(`WhatsApp account ${from} not found for tenant ${tenantId}`);
    }

    // Domain Business Rule: Account status validation
    // Uses domain entity method to encapsulate business logic
    if (!whatsAppAccount.canSendMessages()) {
      throw new Error(`WhatsApp account ${from} cannot send messages. Status: ${whatsAppAccount.status}`);
    }

    // Create message content based on type
    let messageContent: MessageContent;
    
    if (type === 'text') {
      if (!content?.text) {
        throw new Error('Text content is required for text messages');
      }
      messageContent = MessageContent.createText(content.text);
    } else if (type === 'template') {
      if (!template?.name || !template?.language) {
        throw new Error('Template name and language are required for template messages');
      }
      messageContent = MessageContent.createTemplate(
        template.name,
        template.language,
        template.components
      );
    } else {
      throw new Error(`Unsupported message type: ${type}`);
    }

    // Domain Entity Creation: Factory method pattern
    // Message entity encapsulates business rules and validation
    const message = Message.createOutbound(
      from,
      to,
      messageContent,
      whatsAppAccount.id,
      tenantId
    );

    // Persistence through Repository Pattern (Clean Architecture)
    // Save message in "queued" state before external API call
    const savedMessage = await this.messageRepository.save(message);

    try {
      // Send message via WhatsApp API
      const result = await this.whatsAppApiService.sendMessage(
        whatsAppAccount.phoneNumberId,
        whatsAppAccount.accessToken,
        to,
        messageContent
      );

      // Update message with WhatsApp message ID and status
      const sentMessage = savedMessage.markAsSent(result.messageId);
      return await this.messageRepository.update(savedMessage.id, sentMessage);

    } catch (error) {
      // Mark message as failed
      const failedMessage = savedMessage.markAsFailed(error.message);
      await this.messageRepository.update(savedMessage.id, failedMessage);
      
      throw new Error(`Failed to send message: ${error.message}`);
    }
  }
}