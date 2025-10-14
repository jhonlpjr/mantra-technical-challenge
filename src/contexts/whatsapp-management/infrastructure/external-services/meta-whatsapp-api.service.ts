import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { MessageContent } from '../../domain/value-objects/message-content.vo';
import type { WhatsAppApiService } from '../../application/use-cases/send-message.use-case';

@Injectable()
export class MetaWhatsAppApiService implements WhatsAppApiService {
  private readonly apiUrl: string;
  private readonly isDevelopment: boolean;

  constructor(
    private readonly configService: ConfigService,
    private readonly httpService: HttpService,
  ) {
    this.apiUrl = this.configService.get<string>('whatsapp.apiUrl') || 'https://graph.facebook.com/v18.0';
    this.isDevelopment = this.configService.get<string>('app.environment') === 'development';
  }

  async sendMessage(
    phoneNumberId: string,
    accessToken: string,
    to: string,
    messageContent: MessageContent
  ): Promise<{ messageId: string; status: string }> {
    if (this.isDevelopment) {
      // Mock response for development
      return this.mockSendMessage(to, messageContent);
    }

    try {
      const payload = this.buildMessagePayload(to, messageContent);
      const url = `${this.apiUrl}/${phoneNumberId}/messages`;

      const response = await firstValueFrom(
        this.httpService.post(url, payload, {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        })
      );

      return {
        messageId: response.data.messages[0].id,
        status: 'sent'
      };

    } catch (error) {
      console.error('Error sending WhatsApp message:', error.response?.data || error.message);
      throw new Error(`WhatsApp API Error: ${error.response?.data?.error?.message || error.message}`);
    }
  }

  private buildMessagePayload(to: string, messageContent: MessageContent): any {
    const basePayload = {
      messaging_product: 'whatsapp',
      to: to.replace('+', ''), // Remove + for WhatsApp API
      type: messageContent.type,
    };

    if (messageContent.type === 'text') {
      return {
        ...basePayload,
        text: {
          body: messageContent.getText()
        }
      };
    }

    if (messageContent.type === 'template') {
      const templateData = messageContent.getTemplateData();
      return {
        ...basePayload,
        template: {
          name: templateData.name,
          language: templateData.language,
          components: templateData.components
        }
      };
    }

    throw new Error(`Unsupported message type: ${messageContent.type}`);
  }

  private mockSendMessage(
    to: string,
    messageContent: MessageContent
  ): Promise<{ messageId: string; status: string }> {
    // Mock implementation for development/testing
    const mockMessageId = `wamid.mock_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    console.log('🔄 MOCK: Sending WhatsApp message', {
      to,
      type: messageContent.type,
      content: messageContent.type === 'text' ? messageContent.getText() : 'Template message',
      messageId: mockMessageId
    });

    // Simulate API delay
    return new Promise(resolve => {
      setTimeout(() => {
        resolve({
          messageId: mockMessageId,
          status: 'sent'
        });
      }, 500 + Math.random() * 1000); // Random delay between 500-1500ms
    });
  }

  async validateAccessToken(accessToken: string, phoneNumberId: string): Promise<boolean> {
    if (this.isDevelopment) {
      // Mock validation for development
      return accessToken.startsWith('EAAF') || accessToken.includes('mock');
    }

    try {
      const url = `${this.apiUrl}/${phoneNumberId}`;
      
      await firstValueFrom(
        this.httpService.get(url, {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        })
      );

      return true;

    } catch (error) {
      console.error('Token validation failed:', error.response?.data || error.message);
      return false;
    }
  }
}