import type { RealtimeStatus, Unsubscribe } from '@/domain/repositories/common';
import type { UserRole } from '@/domain/entities/User';
import type {
  ChatDatasource,
  DbRecord,
  InsertConversationInput,
  InsertMessageInput,
} from '../DatasourceContracts';
import { demoConversations, demoMessages } from './DemoData';

/**
 * Datasource en memoria con notificaciones instantáneas.
 * Mantiene la misma interfaz que Supabase Realtime para que la UI no cambie.
 */
export class InMemoryChatDatasource implements ChatDatasource {
  private conversations: DbRecord[] = demoConversations.map((row) => ({ ...row }));
  private messages: DbRecord[] = demoMessages.map((row) => ({ ...row }));
  private conversationListeners = new Set<(row: DbRecord) => void>();
  private messageListeners = new Map<string, Set<(row: DbRecord) => void>>();

  private nextId(prefix: string): string {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  }

  async selectConversations(userId: string, role: UserRole): Promise<DbRecord[]> {
    const column = role === 'vendor' ? 'vendor_id' : 'customer_id';
    return this.conversations
      .filter((row) => row[column] === userId)
      .map((row) => ({ ...row }));
  }

  async selectConversationById(id: string): Promise<DbRecord | null> {
    const row = this.conversations.find((item) => item.id === id);
    return row ? { ...row } : null;
  }

  subscribeConversations(
    userId: string,
    role: UserRole,
    listener: (row: DbRecord) => void,
    onStatus?: (status: RealtimeStatus) => void,
  ): Unsubscribe {
    const column = role === 'vendor' ? 'vendor_id' : 'customer_id';
    const wrapped = (row: DbRecord) => {
      if (row[column] === userId) listener({ ...row });
    };
    this.conversationListeners.add(wrapped);
    onStatus?.('connected');
    return () => this.conversationListeners.delete(wrapped);
  }

  async insertConversation(input: InsertConversationInput): Promise<DbRecord> {
    const row: DbRecord = {
      id: this.nextId('conv'),
      customer_id: input.customerId,
      vendor_id: input.vendorId,
      product_id: input.productId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    this.conversations = [row, ...this.conversations];
    this.conversationListeners.forEach((listener) => listener({ ...row }));
    return { ...row };
  }

  async selectMessages(conversationId: string): Promise<DbRecord[]> {
    return this.messages
      .filter((row) => row.conversation_id === conversationId)
      .sort((a, b) => String(a.created_at).localeCompare(String(b.created_at)))
      .map((row) => ({ ...row }));
  }

  subscribeMessages(
    conversationId: string,
    listener: (row: DbRecord) => void,
    onStatus?: (status: RealtimeStatus) => void,
  ): Unsubscribe {
    const listeners = this.messageListeners.get(conversationId) ?? new Set();
    listeners.add(listener);
    this.messageListeners.set(conversationId, listeners);
    onStatus?.('connected');
    return () => {
      listeners.delete(listener);
      if (listeners.size === 0) this.messageListeners.delete(conversationId);
    };
  }

  async insertMessage(input: InsertMessageInput): Promise<DbRecord> {
    const createdAt = new Date().toISOString();
    const row: DbRecord = {
      id: this.nextId('msg'),
      conversation_id: input.conversationId,
      sender_id: input.senderId,
      sender_role: input.senderRole,
      content: input.content,
      created_at: createdAt,
      read: false,
    };
    this.messages.push(row);

    this.conversations = this.conversations.map((conversation) =>
      conversation.id === input.conversationId
        ? {
            ...conversation,
            last_message: input.content,
            last_message_at: createdAt,
            updated_at: createdAt,
          }
        : conversation,
    );
    const updated = this.conversations.find((item) => item.id === input.conversationId);
    if (updated) this.conversationListeners.forEach((listener) => listener({ ...updated }));

    this.messageListeners.get(input.conversationId)?.forEach((listener) => listener({ ...row }));
    return { ...row };
  }
}
