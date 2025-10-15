import { PhoneNumber } from '../../../src/shared/value-objects/phone-number.vo';

describe('PhoneNumber Value Object', () => {
  describe('create', () => {
    it('should create a valid phone number from E.164 format', () => {
      // Arrange & Act
      const phoneNumber = PhoneNumber.create('+1234567890');

      // Assert
      expect(phoneNumber.getValue()).toBe('+1234567890');
    });

    it('should normalize phone number by adding + prefix', () => {
      // Arrange & Act
      const phoneNumber = PhoneNumber.create('1234567890');

      // Assert
      expect(phoneNumber.getValue()).toBe('+1234567890');
    });

    it('should normalize phone number by removing spaces and special characters', () => {
      // Arrange & Act
      const phoneNumber = PhoneNumber.create('+1 (234) 567-890');

      // Assert
      expect(phoneNumber.getValue()).toBe('+1234567890');
    });

    it('should handle international formats correctly', () => {
      // Arrange & Act
      const ukPhone = PhoneNumber.create('+44 20 7946 0958');
      const brazilPhone = PhoneNumber.create('+55 11 99999-8888');

      // Assert
      expect(ukPhone.getValue()).toBe('+442079460958');
      expect(brazilPhone.getValue()).toBe('+5511999998888');
    });

    it('should throw error for invalid phone number starting with 0', () => {
      // Act & Assert
      expect(() => PhoneNumber.create('0234567890')).toThrow('Invalid phone number format');
      expect(() => PhoneNumber.create('+0234567890')).toThrow('Invalid phone number format');
    });

    it('should throw error for phone number too short', () => {
      // Act & Assert
      expect(() => PhoneNumber.create('+')).toThrow('Invalid phone number format');
      expect(() => PhoneNumber.create('')).toThrow('Invalid phone number format');
    });

    it('should throw error for phone number too long', () => {
      // Arrange
      const tooLongNumber = '+1' + '2'.repeat(15); // 16 digits total

      // Act & Assert
      expect(() => PhoneNumber.create(tooLongNumber)).toThrow('Invalid phone number format');
    });

    it('should throw error for empty or whitespace phone number', () => {
      // Act & Assert
      expect(() => PhoneNumber.create('   ')).toThrow('Invalid phone number format');
    });

    it('should throw error for phone number with only special characters', () => {
      // Act & Assert
      expect(() => PhoneNumber.create('+++---')).toThrow('Invalid phone number format');
      expect(() => PhoneNumber.create('()')).toThrow('Invalid phone number format');
    });
  });

  describe('equals', () => {
    it('should return true for identical phone numbers', () => {
      // Arrange
      const phone1 = PhoneNumber.create('+1234567890');
      const phone2 = PhoneNumber.create('+1234567890');

      // Act & Assert
      expect(phone1.equals(phone2)).toBe(true);
    });

    it('should return true for normalized equivalent phone numbers', () => {
      // Arrange
      const phone1 = PhoneNumber.create('+1 (234) 567-890');
      const phone2 = PhoneNumber.create('1234567890');

      // Act & Assert
      expect(phone1.equals(phone2)).toBe(true);
    });

    it('should return false for different phone numbers', () => {
      // Arrange
      const phone1 = PhoneNumber.create('+1234567890');
      const phone2 = PhoneNumber.create('+9876543210');

      // Act & Assert
      expect(phone1.equals(phone2)).toBe(false);
    });
  });

  describe('toString', () => {
    it('should return the normalized phone number as string', () => {
      // Arrange
      const phoneNumber = PhoneNumber.create('+1 (234) 567-890');

      // Act & Assert
      expect(phoneNumber.toString()).toBe('+1234567890');
    });
  });

  describe('getValue', () => {
    it('should return the normalized phone number value', () => {
      // Arrange
      const phoneNumber = PhoneNumber.create('+44 20 7946 0958');

      // Act & Assert
      expect(phoneNumber.getValue()).toBe('+442079460958');
    });
  });

  describe('Edge cases', () => {
    it('should handle minimum valid length phone number', () => {
      // Arrange & Act
      const phoneNumber = PhoneNumber.create('+123');

      // Assert
      expect(phoneNumber.getValue()).toBe('+123');
    });

    it('should handle maximum valid length phone number', () => {
      // Arrange
      const maxLengthNumber = '+1' + '2'.repeat(14); // 15 digits total

      // Act
      const phoneNumber = PhoneNumber.create(maxLengthNumber);

      // Assert
      expect(phoneNumber.getValue()).toBe(maxLengthNumber);
    });

    it('should be immutable', () => {
      // Arrange
      const phoneNumber = PhoneNumber.create('+1234567890');
      const originalValue = phoneNumber.getValue();

      // Act - Try to modify (this should not affect the value)
      // Note: Since the field is private, we can't directly test mutation
      // but we can verify the value remains the same after operations
      phoneNumber.toString();
      phoneNumber.equals(PhoneNumber.create('+9999999999'));

      // Assert
      expect(phoneNumber.getValue()).toBe(originalValue);
    });
  });
});