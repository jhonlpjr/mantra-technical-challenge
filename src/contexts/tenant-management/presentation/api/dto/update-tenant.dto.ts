import { IsOptional, IsString, IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import type { TenantStatus } from '../../../../../shared/types/common.types';

export class UpdateTenantDto {
  @ApiProperty({ description: 'Tenant name', example: 'Acme Corp Updated', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: 'Company name', example: 'Acme Corporation Updated', required: false })
  @IsOptional()
  @IsString()
  companyName?: string;

  @ApiProperty({ description: 'Industry sector', example: 'Fintech', required: false })
  @IsOptional()
  @IsString()
  industry?: string;

  @ApiProperty({ description: 'Timezone', example: 'UTC', required: false })
  @IsOptional()
  @IsString()
  timezone?: string;

  @ApiProperty({ 
    description: 'Tenant status', 
    enum: ['active', 'inactive', 'suspended'],
    example: 'active',
    required: false 
  })
  @IsOptional()
  @IsIn(['active', 'inactive', 'suspended'])
  status?: TenantStatus;
}