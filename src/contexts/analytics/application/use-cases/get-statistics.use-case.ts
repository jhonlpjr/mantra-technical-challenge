import { Injectable, Inject } from '@nestjs/common';
import type { MessageRepository } from '../../../whatsapp-management/domain/repositories/message.repository';
import { GetStatisticsQueryDto } from '../../../whatsapp-management/application/dto/query.dto';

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

@Injectable()
export class GetStatisticsUseCase {
  constructor(
    @Inject('MessageRepository')
    private readonly messageRepository: MessageRepository,
  ) {}

  async execute(
    tenantId: string,
    query: GetStatisticsQueryDto
  ): Promise<StatisticsResult> {
    const startDate = query.startDate ? new Date(query.startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000); // 30 days ago
    const endDate = query.endDate ? new Date(query.endDate) : new Date();

    // Get basic message counts
    const [
      totalMessagesSent,
      totalMessagesReceived,
      sentMessages,
      deliveredMessages,
      readMessages,
      failedMessages,
      uniqueContacts
    ] = await Promise.all([
      this.messageRepository.countByTenantAndDirection(tenantId, 'outbound', startDate, endDate),
      this.messageRepository.countByTenantAndDirection(tenantId, 'inbound', startDate, endDate),
      this.messageRepository.countByTenantAndStatus(tenantId, 'sent', startDate, endDate),
      this.messageRepository.countByTenantAndStatus(tenantId, 'delivered', startDate, endDate),
      this.messageRepository.countByTenantAndStatus(tenantId, 'read', startDate, endDate),
      this.messageRepository.countByTenantAndStatus(tenantId, 'failed', startDate, endDate),
      this.messageRepository.countUniqueContactsByTenant(tenantId, startDate, endDate),
    ]);

    const result: StatisticsResult = {
      period: {
        startDate,
        endDate,
      },
      metrics: {
        totalMessagesSent,
        totalMessagesReceived,
        messagesByStatus: {
          sent: sentMessages,
          delivered: deliveredMessages,
          read: readMessages,
          failed: failedMessages,
        },
        uniqueContacts,
        conversationsStarted: uniqueContacts, // Simplified: assume each unique contact = 1 conversation
        averageResponseTime: '2m 30s', // TODO: Implement actual calculation
      },
    };

    // If specific phone number is requested, add breakdown
    if (query.phoneNumber) {
      // TODO: Implement phone number specific statistics
      result.byPhoneNumber = [
        {
          phoneNumber: query.phoneNumber,
          messagesSent: Math.floor(totalMessagesSent * 0.8), // Mock data
          messagesReceived: Math.floor(totalMessagesReceived * 0.8), // Mock data
        }
      ];
    }

    return result;
  }
}