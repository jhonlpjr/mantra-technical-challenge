import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTenantDto {
  @ApiProperty({ description: 'Tenant name', example: 'Acme Corp' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ description: 'Tenant email', example: 'admin@acme.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ description: 'Company name', example: 'Acme Corporation', required: false })
  @IsOptional()
  @IsString()
  companyName?: string;

  @ApiProperty({ description: 'Industry sector', example: 'Technology', required: false })
  @IsOptional()
  @IsString()
  industry?: string;

  @ApiProperty({ description: 'Timezone', example: 'America/Mexico_City', required: false })
  @IsOptional()
  @IsString()
  timezone?: string;
}