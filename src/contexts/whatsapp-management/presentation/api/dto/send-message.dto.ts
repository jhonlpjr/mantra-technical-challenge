import { 
  IsNotEmpty, 
  IsString, 
  IsOptional, 
  IsEnum, 
  ValidateNested,
  IsArray
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

class TextMessageDto {
  @ApiProperty({ description: 'Message text', example: 'Hello, this is a test message' })
  @IsNotEmpty()
  @IsString()
  text: string;
}

class TemplateComponentDto {
  @ApiProperty({ description: 'Component type', example: 'body' })
  @IsNotEmpty()
  @IsString()
  type: string;

  @ApiProperty({ description: 'Component parameters', required: false })
  @IsOptional()
  @IsArray()
  parameters?: any[];
}

class TemplateMessageDto {
  @ApiProperty({ description: 'Template name', example: 'hello_world' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ description: 'Language code', example: 'en' })
  @IsNotEmpty()
  @IsString()
  language: string;

  @ApiProperty({ description: 'Template components', required: false })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TemplateComponentDto)
  components?: TemplateComponentDto[];
}

export class SendMessageDto {
  @ApiProperty({ 
    description: 'Sender phone number (must be registered for the tenant)', 
    example: '+5215512345678' 
  })
  @IsNotEmpty()
  @IsString()
  from: string;

  @ApiProperty({ 
    description: 'Recipient phone number in E.164 format', 
    example: '+5219876543210' 
  })
  @IsNotEmpty()
  @IsString()
  to: string;

  @ApiProperty({ 
    description: 'Message type', 
    enum: ['text', 'template'],
    example: 'text' 
  })
  @IsEnum(['text', 'template'])
  type: 'text' | 'template';

  @ApiProperty({ 
    description: 'Text message content (required if type is text)', 
    required: false 
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => TextMessageDto)
  content?: TextMessageDto;

  @ApiProperty({ 
    description: 'Template message data (required if type is template)', 
    required: false 
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => TemplateMessageDto)
  template?: TemplateMessageDto;
}