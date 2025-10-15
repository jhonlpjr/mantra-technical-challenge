import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_INTERCEPTOR, APP_GUARD } from '@nestjs/core';

// Application Configuration - Environment-specific settings
import databaseConfig from './app/config/database.config';
import appConfig from './app/config/app.config';
import whatsappConfig from './app/config/whatsapp.config';

// Cross-cutting Concerns - Applied globally across all contexts
import { TenantInterceptor } from './app/interceptors/tenant.interceptor';

// Bounded Context Modules - Each represents a business domain
import { TenantManagementModule } from './contexts/tenant-management/tenant-management.module';
import { WhatsAppManagementModule } from './contexts/whatsapp-management/whatsapp-management.module';
import { AnalyticsModule } from './contexts/analytics/analytics.module';

import { AppController } from './app.controller';
import { AppService } from './app.service';

/**
 * Application Root Module
 * 
 * Main module that bootstraps the entire application following Clean Architecture principles.
 * Orchestrates bounded contexts and provides global infrastructure concerns.
 * 
 * Architecture Decisions:
 * - Global configuration for cross-cutting concerns
 * - Database connection shared across contexts
 * - Multi-tenant interceptor applied globally
 * - Bounded contexts as separate feature modules
 */
@Module({
  imports: [
    // Global Configuration Management
    // Loads environment-specific configurations for all contexts
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig, appConfig, whatsappConfig],
      envFilePath: ['.env.local', '.env'],
    }),

    // Shared Database Infrastructure
    // Single database connection with multi-tenant data isolation
    TypeOrmModule.forRootAsync({
      useFactory: () => databaseConfig(),
    }),

    // Bounded Context Modules - Domain Separation
    // Each module encapsulates its own business logic and dependencies
    TenantManagementModule,
    WhatsAppManagementModule,
    AnalyticsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    
    // Global Cross-Cutting Concerns
    // Multi-tenant interceptor ensures data isolation across all requests
    {
      provide: APP_INTERCEPTOR,
      useClass: TenantInterceptor,
    },
  ],
})
export class AppModule {}
