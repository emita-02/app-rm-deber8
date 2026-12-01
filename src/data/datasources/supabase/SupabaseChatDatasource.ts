import type { RealtimeStatus, Unsubscribe } from '@/domain/repositories/common';
import type { UserRole } from '@/domain/entities/User';
import type {
  ChatDatasource,
  DbRecord,
  InsertConversationInput,
  InsertMessageInput,
} from '../DatasourceContracts';
import { requireSupabaseClient } from './supabaseClient';
import { throwIfError, toRecords } from './query';

function toRealtimeStatus(status: string): RealtimeStatus {
  if (status === 'SUBSCRIBED') return 'connected';
  if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') return 'error';
  if (status === 'CLOSED') return 'disconnected';
  return 'connecting';
}

function ownerColumn(role: UserRole): 'customer_id' | 'vendor_id' {
  return role === 'vendor' ? 'vendor_id' : 'customer_id';
}

/**
 * Adaptador de Supabase Realtime. Si mañana se migra a Appwrite,
 * basta con crear otra clase que implemente `ChatDatasource`.
 */
export class SupabaseChatDatasource implements ChatDatasource {
  async selectConversations(userId: string, role: UserRole): Promise<DbRecord[]> {
    const { data, error } = await requireSupabaseClient()
      .from('chat_conversations')
      .select('*')
      .eq(ownerColumn(role), userId);
    throwIfError(error);
    return toRecords(data);
  }

  async selectConversationById(id: string): Promise<DbRecord | null> {
    const { data, error } = await requireSupabaseClient()
      .from('chat_conversations')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    throwIfError(error);
    return (data as DbRecord | null) ?? null;
  }

  async selectProfileNames(userIds: string[]): Promise<Record<string, string>> {
    const ids = [...new Set(userIds.filter(Boolean))];
    if (ids.length === 0) return {};
    const { data, error } = await requireSupabaseClient()
      .from('profiles')
      .select('id, full_name')
      .in('id', ids);
    throwIfError(error);
    return Object.fromEntries(
      toRecords(data)
        .filter((row) => typeof row.id === 'string' && typeof row.full_name === 'string')
        .map((row) => [row.id as string, row.full_name as string]),
    );
  }

  subscribeConversations(
    userId: string,
    role: UserRole,
    listener: (row: DbRecord) => void,
    onStatus?: (status: RealtimeStatus) => void,
  ): Unsubscribe {
    const client = requireSupabaseClient();
    const channel = client
      .channel(`conversations:${role}:${userId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'chat_conversations',
          filter: `${ownerColumn(role)}=eq.${userId}`,
        },
        (payload) => {
          if (payload.new && typeof payload.new === 'object') {
            listener(payload.new as DbRecord);
          }
        },
      )
      .subscribe((status) => onStatus?.(toRealtimeStatus(status)));

    return () => {
      void client.removeChannel(channel);
    };
  }

  async insertConversation(input: InsertConversationInput): Promise<DbRecord> {
    const { data, error } = await requireSupabaseClient()
      .from('chat_conversations')
      .insert({
        customer_id: input.customerId,
        vendor_id: input.vendorId,
        product_id: input.productId,
      })
      .select('*')
      .single();
    throwIfError(error);
    return (data as DbRecord | null) ?? {};
  }

  async selectMessages(conversationId: string): Promise<DbRecord[]> {
    const { data, error } = await requireSupabaseClient()
      .from('chat_messages')
      .select('*')
      .eq('conversation_id', conversationId);
    throwIfError(error);
    return toRecords(data);
  }

  subscribeMessages(
    conversationId: string,
    listener: (row: DbRecord) => void,
    onStatus?: (status: RealtimeStatus) => void,
  ): Unsubscribe {
    const client = requireSupabaseClient();
    const channel = client
      .channel(`messages:${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          if (payload.new && typeof payload.new === 'object') {
            listener(payload.new as DbRecord);
          }
        },
      )
      .subscribe((status) => onStatus?.(toRealtimeStatus(status)));

    return () => {
      void client.removeChannel(channel);
    };
  }

  async insertMessage(input: InsertMessageInput): Promise<DbRecord> {
    const { data, error } = await requireSupabaseClient()
      .from('chat_messages')
      .insert({
        conversation_id: input.conversationId,
        sender_id: input.senderId,
        sender_role: input.senderRole,
        content: input.content,
        read: false,
      })
      .select('*')
      .single();
    throwIfError(error);
    return (data as DbRecord | null) ?? {};
  }
}
