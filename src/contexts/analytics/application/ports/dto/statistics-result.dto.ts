export interface StatisticsResult {
  period: {
    startDate: Date;
    endDate: Date;
  };
  metrics: {
    totalMessagesSent: number;
    totalMessagesReceived: number;
    messagesByStatus: {
      sent: number;
      delivered: number;
      read: number;
      failed: number;
    };
    uniqueContacts: number;
    conversationsStarted: number;
    averageResponseTime?: string;
  };
  byPhoneNumber?: Array<{
    phoneNumber: string;
    messagesSent: number;
    messagesReceived: number;
  }>;
}