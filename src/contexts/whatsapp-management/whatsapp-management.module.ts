import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';

// Controllers - Presentation layer for handling HTTP requests and responses
import { WhatsAppAccountController } from './presentation/api/controllers/whatsapp-account.controller';
import { WhatsAppMessageController } from './presentation/api/controllers/whatsapp-message.controller';
import { WhatsAppWebhookController } from './presentation/api/controllers/whatsapp-webhook.controller';

// Entities - TypeORM database entities for persistence layer
import { WhatsAppAccountTypeOrmEntity } from './infrastructure/persistence/database/entities/whatsapp-account.typeorm.entity';
import { MessageTypeOrmEntity } from './infrastructure/persistence/database/entities/message.typeorm.entity';

// Repositories - Infrastructure adapters implementing domain repository contracts
import { WhatsAppAccountTypeOrmRepository } from './infrastructure/persistence/database/repositories/whatsapp-account.typeorm.repository';
import { MessageTypeOrmRepository } from './infrastructure/persistence/database/repositories/message.typeorm.repository';

// External Services - Infrastructure adapters for third-party API integration
import { MetaWhatsAppApiService } from './infrastructure/adapters/whatsapp-api/meta-whatsapp-api.service';

// Use Cases - Application layer business logic orchestrators
import { RegisterWhatsAppAccountUseCase } from './application/use-cases/register-whatsapp-account.use-case';
import { SendMessageUseCase } from './application/use-cases/send-message.use-case';
import { GetMessagesUseCase } from './application/use-cases/get-messages.use-case';
import { ProcessWebhookUseCase } from './application/use-cases/process-webhook.use-case';

/**
 * WhatsApp Management Module
 * 
 * Bounded Context responsible for managing WhatsApp Business API integration.
 * Implements Clean Architecture with proper separation of concerns:
 * - Domain: Core business entities and rules
 * - Application: Use cases and business logic orchestration
 * - Infrastructure: External API adapters and database persistence
 * - Presentation: HTTP controllers and API interface
 * 
 * This module handles:
 * - WhatsApp account registration and management
 * - Message sending and receiving
 * - Webhook processing for real-time updates
 * - Integration with Meta's WhatsApp Cloud API
 */
@Module({
  imports: [
    // TypeORM entities registration for database operations
    TypeOrmModule.forFeature([
      WhatsAppAccountTypeOrmEntity,
      MessageTypeOrmEntity,
    ]),
    // HTTP client configuration for WhatsApp API integration
    HttpModule.register({
      timeout: 10000, // 10 seconds timeout for WhatsApp API calls
      maxRedirects: 3,
    }),
    // Configuration module for environment variables access
    ConfigModule,
  ],
  controllers: [
    WhatsAppAccountController,
    WhatsAppMessageController,
    WhatsAppWebhookController,
  ],
  providers: [
    // Repository Implementations - Concrete classes for direct injection
    WhatsAppAccountTypeOrmRepository,
    MessageTypeOrmRepository,
    
    // Repository Abstractions - Interface-based dependency injection
    // Allows for easy testing and implementation swapping
    {
      provide: 'WhatsAppAccountRepository',
      useClass: WhatsAppAccountTypeOrmRepository,
    },
    {
      provide: 'MessageRepository',
      useClass: MessageTypeOrmRepository,
    },

    // External Service Implementations - Third-party API adapters
    MetaWhatsAppApiService,
    
    // Service Abstractions - Interface-based dependency injection
    // Enables easy mocking for testing and provider switching
    {
      provide: 'WhatsAppApiService',
      useClass: MetaWhatsAppApiService,
    },

    // Use Cases - Business logic orchestrators injected as services
    // Each use case encapsulates a specific business operation
    RegisterWhatsAppAccountUseCase,
    SendMessageUseCase,
    GetMessagesUseCase,
    ProcessWebhookUseCase,
  ],
  exports: [
    // Export repository interfaces for cross-context usage
    // Other bounded contexts can access WhatsApp data through these abstractions
    'WhatsAppAccountRepository',
    'MessageRepository',
    
    // Export service interfaces for external API access
    // Allows other modules to integrate with WhatsApp API if needed
    'WhatsAppApiService',
    
    // Export specific use cases for inter-context communication
    // ProcessWebhookUseCase is exported for analytics context integration
    ProcessWebhookUseCase,
  ],
})
export class WhatsAppManagementModule {}