import { IsOptional, IsString, IsDateString, IsEnum, IsInt, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class GetMessagesQueryDto {
  @ApiProperty({ 
    description: 'Filter by sender phone number', 
    required: false,
    example: '+5215512345678' 
  })
  @IsOptional()
  @IsString()
  from?: string;

  @ApiProperty({ 
    description: 'Filter by recipient phone number', 
    required: false,
    example: '+5219876543210' 
  })
  @IsOptional()
  @IsString()
  to?: string;

  @ApiProperty({ 
    description: 'Filter by message status', 
    enum: ['queued', 'sent', 'delivered', 'read', 'failed'],
    required: false 
  })
  @IsOptional()
  @IsEnum(['queued', 'sent', 'delivered', 'read', 'failed'])
  status?: string;

  @ApiProperty({ 
    description: 'Start date for filtering (ISO string)', 
    required: false,
    example: '2025-10-01T00:00:00.000Z' 
  })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiProperty({ 
    description: 'End date for filtering (ISO string)', 
    required: false,
    example: '2025-10-31T23:59:59.999Z' 
  })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiProperty({ 
    description: 'Page number', 
    required: false,
    default: 1,
    minimum: 1 
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiProperty({ 
    description: 'Number of items per page', 
    required: false,
    default: 50,
    minimum: 1,
    maximum: 100 
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 50;
}

export class GetStatisticsQueryDto {
  @ApiProperty({ 
    description: 'Start date for statistics (ISO string)', 
    required: false,
    example: '2025-10-01T00:00:00.000Z' 
  })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiProperty({ 
    description: 'End date for statistics (ISO string)', 
    required: false,
    example: '2025-10-31T23:59:59.999Z' 
  })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiProperty({ 
    description: 'Filter by specific phone number', 
    required: false,
    example: '+5215512345678' 
  })
  @IsOptional()
  @IsString()
  phoneNumber?: string;
}