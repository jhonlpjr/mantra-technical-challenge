import { MessageContent } from '../../../domain/value-objects/message-content.vo';

export interface WhatsAppApiService {
  sendMessage(
    phoneNumberId: string,
    accessToken: string,
    to: string,
    messageContent: MessageContent
  ): Promise<{ messageId: string; status: string }>;

  registerWebhook(
    phoneNumberId: string,
    accessToken: string,
    webhookUrl: string,
    verifyToken: string
  ): Promise<void>;

  verifyPhoneNumber(
    phoneNumberId: string,
    accessToken: string
  ): Promise<{ verified: boolean; displayPhoneNumber: string }>;
}