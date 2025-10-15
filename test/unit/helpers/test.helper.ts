/**
 * Test Utilities for Unit Tests
 * Provides common mocks and helpers for testing
 */

export class TestHelper {
  /**
   * Creates a mock repository with common methods
   */
  static createMockRepository() {
    return {
      save: jest.fn(),
      update: jest.fn(),
      findById: jest.fn(),
      findAll: jest.fn(),
      delete: jest.fn(),
      findByEmail: jest.fn(),
      findByTenantId: jest.fn(),
    };
  }

  /**
   * Creates a mock WhatsApp API Service
   */
  static createMockWhatsAppApiService() {
    return {
      sendMessage: jest.fn(),
      verifyWebhook: jest.fn(),
      processWebhookEvent: jest.fn(),
    };
  }

  /**
   * Creates a mock tenant for testing
   */
  static createMockTenant(overrides = {}) {
    return {
      id: 'tenant-123',
      name: 'Test Tenant',
      email: 'test@example.com',
      status: 'active',
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-01'),
      ...overrides,
    };
  }

  /**
   * Creates a mock WhatsApp account for testing
   */
  static createMockWhatsAppAccount(overrides = {}) {
    return {
      id: 'account-123',
      tenantId: 'tenant-123',
      phoneNumber: '+1234567890',
      phoneNumberId: 'phone-123',
      businessAccountId: 'business-123',
      accessToken: 'token-123',
      status: 'verified',
      canSendMessages: jest.fn().mockReturnValue(true),
      ...overrides,
    };
  }

  /**
   * Creates a mock message for testing
   */
  static createMockMessage(overrides = {}) {
    return {
      id: 'message-123',
      from: '+1234567890',
      to: '+0987654321',
      content: { text: 'Test message' },
      type: 'text',
      direction: 'outbound',
      status: 'queued',
      tenantId: 'tenant-123',
      whatsAppAccountId: 'account-123',
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-01'),
      markAsSent: jest.fn(),
      markAsDelivered: jest.fn(),
      markAsRead: jest.fn(),
      markAsFailed: jest.fn(),
      ...overrides,
    };
  }

  /**
   * Creates mock statistics data
   */
  static createMockStatistics(overrides = {}) {
    return {
      period: {
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-01-31'),
      },
      metrics: {
        totalMessagesSent: 100,
        totalMessagesReceived: 80,
        messagesByStatus: {
          sent: 90,
          delivered: 85,
          read: 70,
          failed: 10,
        },
        uniqueContacts: 25,
        conversationsStarted: 25,
        averageResponseTime: '2m 30s',
      },
      ...overrides,
    };
  }

  /**
   * Waits for async operations in tests
   */
  static async waitFor(ms: number = 0): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Resets all mocks for clean test state
   */
  static resetAllMocks(): void {
    jest.resetAllMocks();
    jest.clearAllMocks();
  }
}