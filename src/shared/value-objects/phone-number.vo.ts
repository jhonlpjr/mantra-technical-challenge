import { validate as isValidUUID } from 'uuid';

export class PhoneNumber {
  private constructor(private readonly value: string) {}

  static create(phoneNumber: string): PhoneNumber {
    const normalized = this.normalize(phoneNumber);
    
    if (!this.isValid(normalized)) {
      throw new Error(`Invalid phone number format: ${phoneNumber}`);
    }
    
    return new PhoneNumber(normalized);
  }

  private static normalize(phoneNumber: string): string {
    // Remove all non-numeric characters except +
    let normalized = phoneNumber.replace(/[^\d+]/g, '');
    
    // Ensure it starts with +
    if (!normalized.startsWith('+')) {
      normalized = '+' + normalized;
    }
    
    return normalized;
  }

  private static isValid(phoneNumber: string): boolean {
    // E.164 format validation: + followed by 1-15 digits
    const e164Pattern = /^\+[1-9]\d{1,14}$/;
    return e164Pattern.test(phoneNumber);
  }

  getValue(): string {
    return this.value;
  }

  equals(other: PhoneNumber): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}