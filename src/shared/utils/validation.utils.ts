import { validate as isValidUUID } from 'uuid';
import { PhoneNumber } from '../value-objects/phone-number.vo';

export class ValidationUtils {
  static isValidUUID(id: string): boolean {
    return isValidUUID(id);
  }

  static isValidPhoneNumber(phoneNumber: string): boolean {
    try {
      PhoneNumber.create(phoneNumber);
      return true;
    } catch {
      return false;
    }
  }

  static sanitizeString(str: string): string {
    return str.trim().replace(/\s+/g, ' ');
  }

  static isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }
}