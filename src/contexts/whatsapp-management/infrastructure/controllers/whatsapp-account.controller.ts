import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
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
import { RegisterWhatsAppAccountUseCase } from '../../application/use-cases/register-whatsapp-account.use-case';
import { RegisterWhatsAppAccountDto } from '../../application/dto/register-whatsapp-account.dto';
import { TenantGuard } from '../../../../app/guards/tenant.guard';
import { Tenant } from '../../../../shared/decorators/tenant.decorator';

@ApiTags('WhatsApp Account Management')
@Controller('tenants/:tenantId/whatsapp/accounts')
@UseGuards(TenantGuard)
@ApiBearerAuth()
export class WhatsAppAccountController {
  constructor(
    private readonly registerWhatsAppAccountUseCase: RegisterWhatsAppAccountUseCase,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Register a new WhatsApp Business account for tenant' })
  @ApiParam({ name: 'tenantId', description: 'Tenant ID', format: 'uuid' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'WhatsApp account registered successfully',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Phone number already registered',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid phone number or token',
  })
  async register(
    @Param('tenantId') tenantId: string,
    @Body() registerDto: RegisterWhatsAppAccountDto,
  ) {
    return await this.registerWhatsAppAccountUseCase.execute(tenantId, registerDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all WhatsApp accounts for tenant' })
  @ApiParam({ name: 'tenantId', description: 'Tenant ID', format: 'uuid' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'List of WhatsApp accounts',
  })
  async findAll(@Param('tenantId') tenantId: string) {
    // TODO: Implement GetWhatsAppAccountsUseCase
    return { message: 'Get WhatsApp accounts - Not implemented yet' };
  }

  @Get(':phoneNumberId')
  @ApiOperation({ summary: 'Get WhatsApp account by phone number ID' })
  @ApiParam({ name: 'tenantId', description: 'Tenant ID', format: 'uuid' })
  @ApiParam({ name: 'phoneNumberId', description: 'WhatsApp Phone Number ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'WhatsApp account found',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'WhatsApp account not found',
  })
  async findOne(
    @Param('tenantId') tenantId: string,
    @Param('phoneNumberId') phoneNumberId: string,
  ) {
    // TODO: Implement GetWhatsAppAccountUseCase
    return { message: `Get WhatsApp account ${phoneNumberId} - Not implemented yet` };
  }

  @Patch(':phoneNumberId')
  @ApiOperation({ summary: 'Update WhatsApp account configuration' })
  @ApiParam({ name: 'tenantId', description: 'Tenant ID', format: 'uuid' })
  @ApiParam({ name: 'phoneNumberId', description: 'WhatsApp Phone Number ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'WhatsApp account updated successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'WhatsApp account not found',
  })
  async update(
    @Param('tenantId') tenantId: string,
    @Param('phoneNumberId') phoneNumberId: string,
    @Body() updateDto: any, // TODO: Create UpdateWhatsAppAccountDto
  ) {
    // TODO: Implement UpdateWhatsAppAccountUseCase
    return { message: `Update WhatsApp account ${phoneNumberId} - Not implemented yet` };
  }

  @Delete(':phoneNumberId')
  @ApiOperation({ summary: 'Delete WhatsApp account' })
  @ApiParam({ name: 'tenantId', description: 'Tenant ID', format: 'uuid' })
  @ApiParam({ name: 'phoneNumberId', description: 'WhatsApp Phone Number ID' })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'WhatsApp account deleted successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'WhatsApp account not found',
  })
  async remove(
    @Param('tenantId') tenantId: string,
    @Param('phoneNumberId') phoneNumberId: string,
  ) {
    // TODO: Implement DeleteWhatsAppAccountUseCase
    return { message: `Delete WhatsApp account ${phoneNumberId} - Not implemented yet` };
  }
}