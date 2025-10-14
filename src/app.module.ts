import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_INTERCEPTOR, APP_GUARD } from '@nestjs/core';

// Configuration
import databaseConfig from './app/config/database.config';
import appConfig from './app/config/app.config';
import whatsappConfig from './app/config/whatsapp.config';

// Global interceptors and guards
import { TenantInterceptor } from './app/interceptors/tenant.interceptor';

// Context modules
import { TenantManagementModule } from './contexts/tenant-management/tenant-management.module';
import { WhatsAppManagementModule } from './contexts/whatsapp-management/whatsapp-management.module';
import { AnalyticsModule } from './contexts/analytics/analytics.module';

import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig, appConfig, whatsappConfig],
      envFilePath: ['.env.local', '.env'],
    }),

    // Database
    TypeOrmModule.forRootAsync({
      useFactory: () => databaseConfig(),
    }),

    // Context modules
    TenantManagementModule,
    WhatsAppManagementModule,
    AnalyticsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    
    // Global interceptors
    {
      provide: APP_INTERCEPTOR,
      useClass: TenantInterceptor,
    },
  ],
})
export class AppModule {}
