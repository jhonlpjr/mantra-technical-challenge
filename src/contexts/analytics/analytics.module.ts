import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { StatisticsController } from './presentation/api/controllers/statistics.controller';
import { GetStatisticsUseCase } from './application/use-cases/get-statistics.use-case';
import { WhatsAppManagementModule } from '../whatsapp-management/whatsapp-management.module';

@Module({
  imports: [
    ConfigModule,
    WhatsAppManagementModule, // Import to access MessageRepository
  ],
  controllers: [
    StatisticsController,
  ],
  providers: [
    GetStatisticsUseCase,
  ],
  exports: [
    GetStatisticsUseCase,
  ],
})
export class AnalyticsModule {}