import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, FindManyOptions } from 'typeorm';
import type { MessageRepository } from '../../../../application/ports/repositories/message.repository';
import { Message } from '../../../../domain/entities/message.entity';
import { MessageContent } from '../../../../domain/value-objects/message-content.vo';
import { MessageTypeOrmEntity } from '../entities/message.typeorm.entity';
import type { PaginationOptions, PaginationResult } from '../../../../../../shared/types/common.types';
import { API_CONSTANTS } from '../../../../../../shared/constants/api.constants';

@Injectable()
export class MessageTypeOrmRepository implements MessageRepository {
  constructor(
    @InjectRepository(MessageTypeOrmEntity)
    private readonly repository: Repository<MessageTypeOrmEntity>,
  ) {}

  async findById(id: string): Promise<Message | null> {
    const entity = await this.repository.findOne({ where: { id } });
    return entity ? this.toDomain(entity) : null;
  }

  async findByMessageId(messageId: string): Promise<Message | null> {
    const entity = await this.repository.findOne({ where: { messageId } });
    return entity ? this.toDomain(entity) : null;
  }

  async findByTenant(
    tenantId: string,
    options?: PaginationOptions & {
      fromPhoneNumber?: string;
      toPhoneNumber?: string;
      startDate?: Date;
      endDate?: Date;
      status?: string;
    }
  ): Promise<PaginationResult<Message>> {
    const {
      page = API_CONSTANTS.PAGINATION.DEFAULT_PAGE,
      limit = API_CONSTANTS.PAGINATION.DEFAULT_LIMIT,
      fromPhoneNumber,
      toPhoneNumber,
      startDate,
      endDate,
      status
    } = options || {};

    const queryBuilder = this.repository
      .createQueryBuilder('message')
      .where('message.tenantId = :tenantId', { tenantId });

    if (fromPhoneNumber) {
      queryBuilder.andWhere('message.fromPhoneNumber = :fromPhoneNumber', { fromPhoneNumber });
    }

    if (toPhoneNumber) {
      queryBuilder.andWhere('message.toPhoneNumber = :toPhoneNumber', { toPhoneNumber });
    }

    if (status) {
      queryBuilder.andWhere('message.status = :status', { status });
    }

    if (startDate || endDate) {
      if (startDate && endDate) {
        queryBuilder.andWhere('message.timestamp BETWEEN :startDate AND :endDate', {
          startDate,
          endDate
        });
      } else if (startDate) {
        queryBuilder.andWhere('message.timestamp >= :startDate', { startDate });
      } else if (endDate) {
        queryBuilder.andWhere('message.timestamp <= :endDate', { endDate });
      }
    }

    const [entities, total] = await queryBuilder
      .orderBy('message.timestamp', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return {
      data: entities.map(entity => this.toDomain(entity)),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  async findConversation(
    tenantId: string,
    phoneNumber: string,
    options?: PaginationOptions
  ): Promise<PaginationResult<Message>> {
    const {
      page = API_CONSTANTS.PAGINATION.DEFAULT_PAGE,
      limit = API_CONSTANTS.PAGINATION.DEFAULT_LIMIT
    } = options || {};

    const [entities, total] = await this.repository.findAndCount({
      where: [
        { tenantId, fromPhoneNumber: phoneNumber },
        { tenantId, toPhoneNumber: phoneNumber }
      ],
      order: { timestamp: 'DESC' },
      skip: (page - 1) * limit,
      take: limit
    });

    return {
      data: entities.map(entity => this.toDomain(entity)),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  async save(message: Message): Promise<Message> {
    const entity = this.toEntity(message);
    const savedEntity = await this.repository.save(entity);
    return this.toDomain(savedEntity);
  }

  async update(id: string, message: Partial<Message>): Promise<Message> {
    const updateData = this.toEntity(message as Message);
    await this.repository.update(id, updateData);
    
    const updatedEntity = await this.repository.findOne({ where: { id } });
    if (!updatedEntity) {
      throw new Error(`Message with ID ${id} not found after update`);
    }
    
    return this.toDomain(updatedEntity);
  }

  async updateByMessageId(messageId: string, updates: Partial<Message>): Promise<Message> {
    const updateData = this.toEntity(updates as Message);
    await this.repository.update({ messageId }, updateData);
    
    const updatedEntity = await this.repository.findOne({ where: { messageId } });
    if (!updatedEntity) {
      throw new Error(`Message with messageId ${messageId} not found after update`);
    }
    
    return this.toDomain(updatedEntity);
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }

  async countByTenantAndStatus(
    tenantId: string,
    status: string,
    startDate?: Date,
    endDate?: Date
  ): Promise<number> {
    const queryBuilder = this.repository
      .createQueryBuilder('message')
      .where('message.tenantId = :tenantId', { tenantId })
      .andWhere('message.status = :status', { status });

    if (startDate && endDate) {
      queryBuilder.andWhere('message.timestamp BETWEEN :startDate AND :endDate', {
        startDate,
        endDate
      });
    }

    return await queryBuilder.getCount();
  }

  async countByTenantAndDirection(
    tenantId: string,
    direction: 'inbound' | 'outbound',
    startDate?: Date,
    endDate?: Date
  ): Promise<number> {
    const queryBuilder = this.repository
      .createQueryBuilder('message')
      .where('message.tenantId = :tenantId', { tenantId })
      .andWhere('message.direction = :direction', { direction });

    if (startDate && endDate) {
      queryBuilder.andWhere('message.timestamp BETWEEN :startDate AND :endDate', {
        startDate,
        endDate
      });
    }

    return await queryBuilder.getCount();
  }

  async countUniqueContactsByTenant(
    tenantId: string,
    startDate?: Date,
    endDate?: Date
  ): Promise<number> {
    const queryBuilder = this.repository
      .createQueryBuilder('message')
      .select('COUNT(DISTINCT CASE WHEN message.direction = \'inbound\' THEN message.fromPhoneNumber ELSE message.toPhoneNumber END)', 'count')
      .where('message.tenantId = :tenantId', { tenantId });

    if (startDate && endDate) {
      queryBuilder.andWhere('message.timestamp BETWEEN :startDate AND :endDate', {
        startDate,
        endDate
      });
    }

    const result = await queryBuilder.getRawOne();
    return parseInt(result.count) || 0;
  }

  private toDomain(entity: MessageTypeOrmEntity): Message {
    let messageContent: MessageContent;
    
    if (entity.content.type === 'text') {
      messageContent = MessageContent.createText(entity.content.data.text);
    } else if (entity.content.type === 'template') {
      messageContent = MessageContent.createTemplate(
        entity.content.data.name,
        entity.content.data.language.code,
        entity.content.data.components
      );
    } else {
      // Default fallback for other types
      messageContent = MessageContent.createText(`[${entity.content.type.toUpperCase()}] Message`);
    }

    const message = new Message(
      entity.messageId || '',
      entity.direction,
      entity.fromPhoneNumber,
      entity.toPhoneNumber,
      entity.type,
      messageContent,
      entity.status,
      entity.timestamp,
      entity.whatsappAccountId,
      entity.metadata
    );
    
    // Set base properties
    (message as any).id = entity.id;
    (message as any).tenantId = entity.tenantId;
    (message as any).createdAt = entity.createdAt;
    (message as any).updatedAt = entity.updatedAt;
    
    return message;
  }

  private toEntity(message: Message): Partial<MessageTypeOrmEntity> {
    return {
      messageId: message.messageId || undefined,
      direction: message.direction,
      fromPhoneNumber: message.fromPhoneNumber,
      toPhoneNumber: message.toPhoneNumber,
      type: message.type,
      content: {
        type: message.content.type,
        data: message.content.data
      },
      status: message.status,
      timestamp: message.timestamp,
      whatsappAccountId: message.whatsappAccountId,
      metadata: message.metadata,
      tenantId: (message as any).tenantId,
    };
  }
}