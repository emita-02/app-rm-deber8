import type { ChatConversation } from '@/domain/entities/ChatConversation';
import type { Product } from '@/domain/entities/Product';
import type { DbRecord } from '../datasources/DatasourceContracts';
import { readDate, readString } from './RecordReader';

export class ConversationMapper {
  static toDomain(row: DbRecord, product?: Product): ChatConversation {
    return {
      id: readString(row, ['id']),
      customerId: readString(row, ['customer_id', 'customerId', 'user_id']),
      vendorId: readString(row, ['vendor_id', 'vendorId', 'seller_id']),
      productId: readString(row, ['product_id', 'productId']),
      customerName: readString(row, ['customer_name', 'customerName']) || undefined,
      vendorName: readString(row, ['vendor_name', 'vendorName']) || undefined,
      product,
      lastMessage: readString(row, ['last_message', 'lastMessage']) || undefined,
      lastMessageAt: readDate(row, ['last_message_at', 'lastMessageAt', 'updated_at']),
      createdAt: readDate(row, ['created_at', 'createdAt']),
      updatedAt: readDate(row, ['updated_at', 'updatedAt']),
    };
  }
}
