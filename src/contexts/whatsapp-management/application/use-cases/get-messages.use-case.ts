import { Injectable, Inject } from '@nestjs/common';
import type { MessageRepository } from '../../domain/repositories/message.repository';
import type { PaginationOptions, PaginationResult } from '../../../../shared/types/common.types';
import { Message } from '../../domain/entities/message.entity';

@Injectable()
export class GetMessagesUseCase {
  constructor(
    @Inject('MessageRepository')
    private readonly messageRepository: MessageRepository,
  ) {}

  async execute(
    tenantId: string,
    options?: PaginationOptions & {
      fromPhoneNumber?: string;
      toPhoneNumber?: string;
      startDate?: Date;
      endDate?: Date;
      status?: string;
    }
  ): Promise<PaginationResult<Message>> {
    return await this.messageRepository.findByTenant(tenantId, options);
  }
}