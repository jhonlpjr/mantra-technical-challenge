import { BaseTenantEntity } from '../../../../shared/entities/base-tenant.entity';
import type { TenantStatus } from '../../../../shared/types/common.types';

export class WhatsAppAccount extends BaseTenantEntity {
  constructor(
    public readonly phoneNumber: string,
    public readonly phoneNumberId: string,
    public readonly businessAccountId: string,
    public readonly displayName: string,
    public readonly accessToken: string,
    public readonly status: TenantStatus,
    public readonly webhookUrl?: string,
    public readonly webhookSecret?: string,
    public readonly metadata?: {
      companyName?: string;
      industry?: string;
      timezone?: string;
    }
  ) {
    super();
  }

  static create(
    phoneNumber: string,
    phoneNumberId: string,
    businessAccountId: string,
    displayName: string,
    accessToken: string,
    webhookUrl?: string,
    webhookSecret?: string,
    metadata?: {
      companyName?: string;
      industry?: string;
      timezone?: string;
    }
  ): WhatsAppAccount {
    // Validate phone number format (E.164)
    if (!phoneNumber.match(/^\+[1-9]\d{1,14}$/)) {
      throw new Error(`Invalid phone number format: ${phoneNumber}`);
    }

    return new WhatsAppAccount(
      phoneNumber,
      phoneNumberId,
      businessAccountId,
      displayName.trim(),
      accessToken,
      'active',
      webhookUrl,
      webhookSecret,
      metadata
    );
  }

  isActive(): boolean {
    return this.status === 'active';
  }

  canSendMessages(): boolean {
    return this.isActive() && !!this.accessToken && !!this.phoneNumberId;
  }

  hasWebhook(): boolean {
    return !!this.webhookUrl;
  }

  suspend(): WhatsAppAccount {
    return new WhatsAppAccount(
      this.phoneNumber,
      this.phoneNumberId,
      this.businessAccountId,
      this.displayName,
      this.accessToken,
      'suspended',
      this.webhookUrl,
      this.webhookSecret,
      this.metadata
    );
  }

  updateToken(newAccessToken: string): WhatsAppAccount {
    if (!newAccessToken || newAccessToken.trim().length === 0) {
      throw new Error('Access token cannot be empty');
    }

    return new WhatsAppAccount(
      this.phoneNumber,
      this.phoneNumberId,
      this.businessAccountId,
      this.displayName,
      newAccessToken.trim(),
      this.status,
      this.webhookUrl,
      this.webhookSecret,
      this.metadata
    );
  }
}