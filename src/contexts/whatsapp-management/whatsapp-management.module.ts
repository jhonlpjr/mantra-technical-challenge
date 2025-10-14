import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';

// Controllers
import { WhatsAppAccountController } from './infrastructure/controllers/whatsapp-account.controller';
import { WhatsAppMessageController } from './infrastructure/controllers/whatsapp-message.controller';
import { WhatsAppWebhookController } from './infrastructure/controllers/whatsapp-webhook.controller';

// Entities
import { WhatsAppAccountTypeOrmEntity } from './infrastructure/entities/whatsapp-account.typeorm.entity';
import { MessageTypeOrmEntity } from './infrastructure/entities/message.typeorm.entity';

// Repositories
import { WhatsAppAccountTypeOrmRepository } from './infrastructure/repositories/whatsapp-account.typeorm.repository';
import { MessageTypeOrmRepository } from './infrastructure/repositories/message.typeorm.repository';

// External Services
import { MetaWhatsAppApiService } from './infrastructure/external-services/meta-whatsapp-api.service';

// Use Cases
import { RegisterWhatsAppAccountUseCase } from './application/use-cases/register-whatsapp-account.use-case';
import { SendMessageUseCase } from './application/use-cases/send-message.use-case';
import { GetMessagesUseCase } from './application/use-cases/get-messages.use-case';
import { ProcessWebhookUseCase } from './application/use-cases/process-webhook.use-case';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      WhatsAppAccountTypeOrmEntity,
      MessageTypeOrmEntity,
    ]),
    HttpModule.register({
      timeout: 10000, // 10 seconds timeout for WhatsApp API calls
      maxRedirects: 3,
    }),
    ConfigModule,
  ],
  controllers: [
    WhatsAppAccountController,
    WhatsAppMessageController,
    WhatsAppWebhookController,
  ],
  providers: [
    // Repositories
    WhatsAppAccountTypeOrmRepository,
    MessageTypeOrmRepository,
    {
      provide: 'WhatsAppAccountRepository',
      useClass: WhatsAppAccountTypeOrmRepository,
    },
    {
      provide: 'MessageRepository',
      useClass: MessageTypeOrmRepository,
    },

    // External Services
    MetaWhatsAppApiService,
    {
      provide: 'WhatsAppApiService',
      useClass: MetaWhatsAppApiService,
    },

    // Use Cases
    RegisterWhatsAppAccountUseCase,
    SendMessageUseCase,
    GetMessagesUseCase,
    ProcessWebhookUseCase,
  ],
  exports: [
    // Export repositories for other modules
    'WhatsAppAccountRepository',
    'MessageRepository',
    
    // Export services for other modules
    'WhatsAppApiService',
    
    // Export use cases that might be used by other contexts
    ProcessWebhookUseCase,
  ],
})
export class WhatsAppManagementModule {}