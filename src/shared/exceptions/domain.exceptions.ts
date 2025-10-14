export class DomainException extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly statusCode: number = 400,
  ) {
    super(message);
    this.name = 'DomainException';
  }
}

export class TenantNotFoundException extends DomainException {
  constructor(tenantId: string) {
    super(`Tenant with ID ${tenantId} not found`, 'TENANT_NOT_FOUND', 404);
  }
}

export class InvalidPhoneNumberException extends DomainException {
  constructor(phoneNumber: string) {
    super(
      `Phone number ${phoneNumber} is not valid`,
      'INVALID_PHONE_NUMBER',
      400,
    );
  }
}

export class WhatsAppAccountAlreadyExistsException extends DomainException {
  constructor(phoneNumber: string) {
    super(
      `WhatsApp account with phone number ${phoneNumber} already exists`,
      'WHATSAPP_ACCOUNT_ALREADY_EXISTS',
      409,
    );
  }
}