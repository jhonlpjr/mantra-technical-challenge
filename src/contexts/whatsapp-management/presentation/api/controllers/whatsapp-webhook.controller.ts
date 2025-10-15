import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  HttpStatus,
  HttpCode,
  Headers,
  ForbiddenException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiQuery,
  ApiHeader,
  ApiExcludeEndpoint,
} from '@nestjs/swagger';
import { ProcessWebhookUseCase } from '../../../application/use-cases/process-webhook.use-case';
import type { WhatsAppWebhookEvent } from '../../../application/ports/dto/whatsapp-webhook-event.dto';

@ApiTags('WhatsApp Webhooks')
@Controller('webhooks/whatsapp')
export class WhatsAppWebhookController {
  constructor(
    private readonly processWebhookUseCase: ProcessWebhookUseCase,
  ) {}

  @Get()
  @ApiOperation({ 
    summary: 'Webhook verification endpoint for Meta WhatsApp Cloud API',
    description: 'Meta will call this endpoint to verify the webhook URL during setup'
  })
  @ApiQuery({ 
    name: 'hub.mode', 
    description: 'Webhook mode (should be "subscribe")',
    example: 'subscribe'
  })
  @ApiQuery({ 
    name: 'hub.challenge', 
    description: 'Challenge string from Meta to echo back',
    example: '1234567890'
  })
  @ApiQuery({ 
    name: 'hub.verify_token', 
    description: 'Verification token configured in Meta',
    example: 'your_verify_token'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Webhook verified successfully - returns challenge',
    schema: { type: 'string' }
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Invalid verify token',
  })
  async verifyWebhook(
    @Query('hub.mode') mode: string,
    @Query('hub.challenge') challenge: string,
    @Query('hub.verify_token') verifyToken: string,
  ): Promise<string> {
    console.log('🔍 Webhook verification request:', { mode, challenge, verifyToken });

    // In production, you should validate the verify token
    const expectedVerifyToken = process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN || 'your_verify_token';
    
    if (mode === 'subscribe' && verifyToken === expectedVerifyToken) {
      console.log('✅ Webhook verified successfully');
      return challenge;
    }

    console.log('❌ Webhook verification failed', { 
      receivedToken: verifyToken, 
      expectedToken: expectedVerifyToken,
      mode 
    });
    throw new ForbiddenException('Invalid verify token or mode');
  }

  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Webhook endpoint to receive WhatsApp events',
    description: 'Meta will send webhook events for messages, message status updates, etc.'
  })
  @ApiHeader({ 
    name: 'X-Hub-Signature-256', 
    description: 'SHA256 signature for webhook verification (optional)',
    required: false
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Webhook processed successfully',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid webhook payload',
  })
  async handleWebhook(
    @Body() webhookEvent: WhatsAppWebhookEvent,
    @Headers('x-hub-signature-256') signature?: string,
  ): Promise<{ status: string }> {
    console.log('📨 Received WhatsApp webhook event:', JSON.stringify(webhookEvent, null, 2));

    try {
      // In production, you should validate the signature
      // if (signature) {
      //   this.validateSignature(JSON.stringify(webhookEvent), signature);
      // }

      await this.processWebhookUseCase.execute(webhookEvent);
      
      console.log('✅ Webhook processed successfully');
      return { status: 'ok' };

    } catch (error) {
      console.error('❌ Error processing webhook:', error);
      
      // Always return 200 to Meta to avoid retries for application errors
      return { status: 'error' };
    }
  }

  // This endpoint is for internal debugging only
  @Post('test')
  @ApiExcludeEndpoint()
  async testWebhook(@Body() testEvent: any): Promise<{ status: string }> {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Test endpoint not available in production');
    }

    console.log('🧪 Processing test webhook event:', testEvent);
    
    try {
      await this.processWebhookUseCase.execute(testEvent);
      return { status: 'test processed' };
    } catch (error) {
      return { status: 'test error' };
    }
  }

  // TODO: Implement signature validation
  // private validateSignature(payload: string, signature: string): void {
  //   const webhookSecret = process.env.WHATSAPP_WEBHOOK_SECRET;
  //   if (!webhookSecret) return;
  //   
  //   const expectedSignature = 'sha256=' + crypto
  //     .createHmac('sha256', webhookSecret)
  //     .update(payload, 'utf8')
  //     .digest('hex');
  //   
  //   if (signature !== expectedSignature) {
  //     throw new Error('Invalid signature');
  //   }
  // }
}