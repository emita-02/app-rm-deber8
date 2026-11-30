import type { ChatMessage } from '@/domain/entities/ChatMessage';
import type { DbRecord } from '../datasources/DatasourceContracts';
import { readBoolean, readDate, readRole, readString } from './RecordReader';

export class MessageMapper {
  static toDomain(row: DbRecord): ChatMessage {
    return {
      id: readString(row, ['id']),
      conversationId: readString(row, ['conversation_id', 'conversationId']),
      senderId: readString(row, ['sender_id', 'senderId']),
      senderRole: readRole(row, ['sender_role', 'senderRole', 'role'], 'customer'),
      content: readString(row, ['content', 'message', 'text', 'body']),
      createdAt: readDate(row, ['created_at', 'createdAt']) ?? new Date().toISOString(),
      read: readBoolean(row, ['read', 'is_read', 'isRead']),
      pending: readBoolean(row, ['pending']),
    };
  }
}
