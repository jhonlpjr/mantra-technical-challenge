import {
  Controller,
  Get,
  Param,
  Query,
  UseGuards,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { GetStatisticsUseCase } from '../../../application/use-cases/get-statistics.use-case';
import { GetStatisticsQueryDto } from '../../../../whatsapp-management/presentation/api/dto/query.dto';
import { TenantGuard } from '../../../../../app/guards/tenant.guard';

@ApiTags('Analytics & Statistics')
@Controller('tenants/:tenantId/whatsapp/statistics')
@UseGuards(TenantGuard)
@ApiBearerAuth()
export class StatisticsController {
  constructor(
    private readonly getStatisticsUseCase: GetStatisticsUseCase,
  ) {}

  @Get()
  @ApiOperation({ 
    summary: 'Get WhatsApp messaging statistics for tenant',
    description: 'Returns comprehensive metrics including message counts, status breakdown, and contact statistics'
  })
  @ApiParam({ name: 'tenantId', description: 'Tenant ID', format: 'uuid' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Statistics retrieved successfully',
    schema: {
      example: {
        period: {
          startDate: '2025-10-01T00:00:00Z',
          endDate: '2025-10-31T23:59:59Z'
        },
        metrics: {
          totalMessagesSent: 450,
          totalMessagesReceived: 320,
          messagesByStatus: {
            sent: 100,
            delivered: 280,
            read: 250,
            failed: 20
          },
          uniqueContacts: 85,
          conversationsStarted: 42,
          averageResponseTime: '2m 30s'
        },
        byPhoneNumber: [
          {
            phoneNumber: '+5215512345678',
            messagesSent: 200,
            messagesReceived: 150
          }
        ]
      }
    }
  })
  async getStatistics(
    @Param('tenantId') tenantId: string,
    @Query() query: GetStatisticsQueryDto,
  ) {
    return await this.getStatisticsUseCase.execute(tenantId, query);
  }
}