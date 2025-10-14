import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { CreateTenantUseCase } from '../../application/use-cases/create-tenant.use-case';
import { 
  GetTenantUseCase, 
  GetAllTenantsUseCase 
} from '../../application/use-cases/get-tenant.use-case';
import { UpdateTenantUseCase } from '../../application/use-cases/update-tenant.use-case';
import { CreateTenantDto } from '../../application/dto/create-tenant.dto';
import { UpdateTenantDto } from '../../application/dto/update-tenant.dto';
import { TenantGuard } from '../../../../app/guards/tenant.guard';

@ApiTags('Tenant Management')
@Controller('tenants')
@ApiBearerAuth()
export class TenantController {
  constructor(
    private readonly createTenantUseCase: CreateTenantUseCase,
    private readonly getTenantUseCase: GetTenantUseCase,
    private readonly getAllTenantsUseCase: GetAllTenantsUseCase,
    private readonly updateTenantUseCase: UpdateTenantUseCase,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new tenant' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Tenant created successfully',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Tenant with email already exists',
  })
  async create(@Body() createTenantDto: CreateTenantDto) {
    return await this.createTenantUseCase.execute(createTenantDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all tenants' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'List of all tenants',
  })
  async findAll() {
    return await this.getAllTenantsUseCase.execute();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get tenant by ID' })
  @ApiParam({ name: 'id', description: 'Tenant ID', format: 'uuid' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Tenant found',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Tenant not found',
  })
  async findOne(@Param('id') id: string) {
    return await this.getTenantUseCase.execute(id);
  }

  @Patch(':id')
  @UseGuards(TenantGuard)
  @ApiOperation({ summary: 'Update tenant' })
  @ApiParam({ name: 'id', description: 'Tenant ID', format: 'uuid' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Tenant updated successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Tenant not found',
  })
  async update(
    @Param('id') id: string,
    @Body() updateTenantDto: UpdateTenantDto,
  ) {
    return await this.updateTenantUseCase.execute(id, updateTenantDto);
  }
}