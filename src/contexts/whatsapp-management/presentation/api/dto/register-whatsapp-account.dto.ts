import { IsNotEmpty, IsString, IsOptional, IsUrl, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterWhatsAppAccountDto {
  @ApiProperty({ 
    description: 'Phone number in E.164 format', 
    example: '+5215512345678' 
  })
  @IsNotEmpty()
  @IsString()
  phoneNumber: string;

  @ApiProperty({ 
    description: 'WhatsApp Phone Number ID from Meta', 
    example: '123456789012345' 
  })
  @IsNotEmpty()
  @IsString()
  phoneNumberId: string;

  @ApiProperty({ 
    description: 'WhatsApp Business Account ID from Meta', 
    example: '987654321098765' 
  })
  @IsNotEmpty()
  @IsString()
  businessAccountId: string;

  @ApiProperty({ 
    description: 'Display name for the WhatsApp Business', 
    example: 'My Business Support' 
  })
  @IsNotEmpty()
  @IsString()
  displayName: string;

  @ApiProperty({ 
    description: 'Access token from Meta WhatsApp Cloud API', 
    example: 'EAAF...' 
  })
  @IsNotEmpty()
  @IsString()
  accessToken: string;

  @ApiProperty({ 
    description: 'Custom webhook URL for this tenant (optional)', 
    example: 'https://myapp.com/webhooks/whatsapp',
    required: false 
  })
  @IsOptional()
  @IsUrl()
  webhookUrl?: string;

  @ApiProperty({ 
    description: 'Webhook secret for verification (optional)', 
    example: 'my-webhook-secret-123',
    required: false 
  })
  @IsOptional()
  @IsString()
  webhookSecret?: string;

  @ApiProperty({ 
    description: 'Additional metadata', 
    required: false,
    example: {
      companyName: 'My Company',
      industry: 'Technology',
      timezone: 'America/Mexico_City'
    }
  })
  @IsOptional()
  metadata?: {
    companyName?: string;
    industry?: string;
    timezone?: string;
  };
}