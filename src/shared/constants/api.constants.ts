export const API_CONSTANTS = {
  PAGINATION: {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 50,
    MAX_LIMIT: 100,
  },
  WHATSAPP: {
    MESSAGE_TYPES: {
      TEXT: 'text',
      TEMPLATE: 'template',
      MEDIA: 'media',
    },
    MESSAGE_STATUS: {
      QUEUED: 'queued',
      SENT: 'sent',
      DELIVERED: 'delivered',
      READ: 'read',
      FAILED: 'failed',
    },
    WEBHOOK_EVENTS: {
      MESSAGES: 'messages',
      MESSAGE_STATUS: 'message_status',
    },
  },
  TENANT: {
    STATUS: {
      ACTIVE: 'active',
      INACTIVE: 'inactive',
      SUSPENDED: 'suspended',
    },
  },
} as const;