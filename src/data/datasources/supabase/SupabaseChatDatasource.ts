import type { RealtimeStatus, Unsubscribe } from '@/domain/repositories/common';
import type { UserRole } from '@/domain/entities/User';
import type {
  ChatDatasource,
  DbRecord,
  InsertConversationInput,
  InsertMessageInput,
} from '../DatasourceContracts';
import { requireSupabaseClient } from './supabaseClient';
import { throwIfError, toRecords, uniqueRealtimeTopic } from './query';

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
 * ids de Supabase Auth / profiles. Evita consultar profiles con valores
 * no UUID como "vendor-regalos-magicos".
 */
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isUuid(value: unknown): value is string {
  return typeof value === 'string' && UUID_PATTERN.test(value.trim());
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
      .eq(ownerColumn(role), String(userId));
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
    const ids = [
      ...new Set(
        userIds
          .filter(isUuid)
          .map((id) => id.trim())
          .filter(Boolean),
      ),
    ];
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

  private async findExistingConversation(input: InsertConversationInput): Promise<DbRecord | null> {
    const { data, error } = await requireSupabaseClient()
      .from('chat_conversations')
      .select('*')
      .eq('product_id', String(input.productId))
      .eq('customer_id', String(input.customerId))
      .eq('vendor_id', String(input.vendorId))
      .maybeSingle();
    throwIfError(error);
    return (data as DbRecord | null) ?? null;
  }

  private async conversationNames(
    input: InsertConversationInput,
  ): Promise<Record<string, string>> {
    try {
      return await this.selectProfileNames([input.customerId, input.vendorId]);
    } catch {
      return {};
    }
  }

  subscribeConversations(
    userId: string,
    role: UserRole,
    listener: (row: DbRecord) => void,
    onStatus?: (status: RealtimeStatus) => void,
  ): Unsubscribe {
    const client = requireSupabaseClient();
    const channel = client.channel(uniqueRealtimeTopic(`conversations:${role}:${userId}`));

    channel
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
    const existing = await this.findExistingConversation(input);
    if (existing) return existing;

    const names = await this.conversationNames(input);
    const { data, error } = await requireSupabaseClient()
      .from('chat_conversations')
      .insert({
        customer_id: String(input.customerId),
        vendor_id: String(input.vendorId),
        product_id: String(input.productId),
        customer_name: names[String(input.customerId).trim()]?.trim() || 'Cliente',
        vendor_name:
          names[String(input.vendorId).trim()]?.trim() ||
          input.vendorName?.trim() ||
          'Regalos Mágicos',
      })
      .select('*')
      .single();

    if (error?.code === '23505') {
      const raced = await this.findExistingConversation(input);
      if (raced) return raced;
    }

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
    const channel = client.channel(uniqueRealtimeTopic(`messages:${conversationId}`));

    channel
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
