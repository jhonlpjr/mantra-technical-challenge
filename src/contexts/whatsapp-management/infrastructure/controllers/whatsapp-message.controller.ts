import {
  Controller,
  Get,
  Post,
  Body,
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
import { SendMessageUseCase } from '../../application/use-cases/send-message.use-case';
import { GetMessagesUseCase } from '../../application/use-cases/get-messages.use-case';
import { SendMessageDto } from '../../application/dto/send-message.dto';
import { GetMessagesQueryDto } from '../../application/dto/query.dto';
import { TenantGuard } from '../../../../app/guards/tenant.guard';
import { Tenant } from '../../../../shared/decorators/tenant.decorator';

@ApiTags('WhatsApp Messages')
@Controller('tenants/:tenantId/whatsapp/messages')
@UseGuards(TenantGuard)
@ApiBearerAuth()
export class WhatsAppMessageController {
  constructor(
    private readonly sendMessageUseCase: SendMessageUseCase,
    private readonly getMessagesUseCase: GetMessagesUseCase,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Send a WhatsApp message' })
  @ApiParam({ name: 'tenantId', description: 'Tenant ID', format: 'uuid' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Message sent successfully',
    schema: {
      example: {
        id: 'uuid',
        messageId: 'wamid.xxx',
        status: 'sent',
        timestamp: '2025-10-14T12:00:00Z',
        from: '+5215512345678',
        to: '+5219876543210',
        type: 'text',
        content: {
          type: 'text',
          data: { text: 'Hello World' }
        }
      }
    }
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid message data or sender not found',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'WhatsApp account not found for tenant',
  })
  async sendMessage(
    @Param('tenantId') tenantId: string,
    @Body() sendMessageDto: SendMessageDto,
  ) {
    return await this.sendMessageUseCase.execute(tenantId, sendMessageDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get messages history with filters and pagination' })
  @ApiParam({ name: 'tenantId', description: 'Tenant ID', format: 'uuid' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Messages retrieved successfully',
    schema: {
      example: {
        data: [
          {
            id: 'uuid',
            messageId: 'wamid.xxx',
            direction: 'outbound',
            from: '+5215512345678',
            to: '+5219876543210',
            type: 'text',
            content: { type: 'text', data: { text: 'Hello' } },
            status: 'delivered',
            timestamp: '2025-10-14T12:00:00Z'
          }
        ],
        pagination: {
          page: 1,
          limit: 50,
          total: 150,
          pages: 3
        }
      }
    }
  })
  async getMessages(
    @Param('tenantId') tenantId: string,
    @Query() query: GetMessagesQueryDto,
  ) {
    return await this.getMessagesUseCase.execute(tenantId, {
      page: query.page || 1,
      limit: query.limit || 50,
      fromPhoneNumber: query.from,
      toPhoneNumber: query.to,
      status: query.status,
      startDate: query.startDate ? new Date(query.startDate) : undefined,
      endDate: query.endDate ? new Date(query.endDate) : undefined,
    });
  }

  @Get('conversations/:contactNumber')
  @ApiOperation({ summary: 'Get conversation history with a specific contact' })
  @ApiParam({ name: 'tenantId', description: 'Tenant ID', format: 'uuid' })
  @ApiParam({ 
    name: 'contactNumber', 
    description: 'Contact phone number in E.164 format',
    example: '+5219876543210'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Conversation history retrieved successfully',
  })
  async getConversation(
    @Param('tenantId') tenantId: string,
    @Param('contactNumber') contactNumber: string,
    @Query() query: { page?: number; limit?: number },
  ) {
    // TODO: Implement GetConversationUseCase
    return {
      data: [],
      pagination: {
        page: query.page || 1,
        limit: query.limit || 50,
        total: 0,
        pages: 0
      }
    };
  }
}