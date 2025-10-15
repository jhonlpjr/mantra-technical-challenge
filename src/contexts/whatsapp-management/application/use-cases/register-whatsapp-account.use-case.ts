import { Injectable, Inject } from '@nestjs/common';
import type { WhatsAppAccountRepository } from '../ports/repositories/whatsapp-account.repository';
import { WhatsAppAccount } from '../../domain/entities/whatsapp-account.entity';
import { RegisterWhatsAppAccountDto } from '../../presentation/api/dto/register-whatsapp-account.dto';
import { WhatsAppAccountAlreadyExistsException } from '../../../../shared/exceptions/domain.exceptions';

@Injectable()
export class RegisterWhatsAppAccountUseCase {
  constructor(
    @Inject('WhatsAppAccountRepository')
    private readonly whatsAppAccountRepository: WhatsAppAccountRepository,
  ) {}

  async execute(
    tenantId: string, 
    registerDto: RegisterWhatsAppAccountDto
  ): Promise<WhatsAppAccount> {
    const {
      phoneNumber,
      phoneNumberId,
      businessAccountId,
      displayName,
      accessToken,
      webhookUrl,
      webhookSecret,
      metadata
    } = registerDto;

    // Check if phone number is already registered
    const existingAccount = await this.whatsAppAccountRepository.findByPhoneNumber(phoneNumber);
    if (existingAccount) {
      throw new WhatsAppAccountAlreadyExistsException(phoneNumber);
    }

    // Check if phoneNumberId is already registered
    const existingByPhoneNumberId = await this.whatsAppAccountRepository.findByPhoneNumberId(phoneNumberId);
    if (existingByPhoneNumberId) {
      throw new WhatsAppAccountAlreadyExistsException(phoneNumberId);
    }

    // Create new WhatsApp account
    const account = WhatsAppAccount.create(
      phoneNumber,
      phoneNumberId,
      businessAccountId,
      displayName,
      accessToken,
      webhookUrl,
      webhookSecret,
      metadata
    );

    // Set tenant ID
    (account as any).tenantId = tenantId;

    return await this.whatsAppAccountRepository.save(account);
  }
}