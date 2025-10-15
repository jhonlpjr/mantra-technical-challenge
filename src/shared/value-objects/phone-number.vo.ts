/**
 * PhoneNumber Value Object
 * 
 * Domain Driven Design Value Object that encapsulates phone number validation
 * and formatting rules. Ensures data integrity and business rule enforcement
 * across the entire application.
 * 
 * Key Characteristics:
 * - Immutable: Cannot be changed after creation
 * - Self-validating: Validates format during construction
 * - E.164 compliant: International phone number standard
 */
export class PhoneNumber {
  // Private constructor enforces creation through factory method
  private constructor(private readonly value: string) {}

  /**
   * Factory Method Pattern
   * Creates a PhoneNumber instance with validation and normalization
   */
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