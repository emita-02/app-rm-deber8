import type { ChatConversation } from '../entities/ChatConversation';
import type { ChatMessage } from '../entities/ChatMessage';
import type { UserRole } from '../entities/User';
import type { RealtimeStatus, Unsubscribe } from './common';

export interface OpenConversationInput {
  customerId: string;
  vendorId: string;
  productId: string;
}

export interface SendMessageInput {
  conversationId: string;
  senderId: string;
  senderRole: UserRole;
  content: string;
}

/**
 * Puerto de chat. La UI y los casos de uso solo conocen esta interfaz:
 * cambiar Supabase Realtime por Appwrite no requiere tocarlos.
 */
export interface ChatRealtimeRepository {
  listConversations(userId: string, role: UserRole): Promise<ChatConversation[]>;
  getConversationById(id: string): Promise<ChatConversation | null>;
  observeConversations(
    userId: string,
    role: UserRole,
    listener: (conversation: ChatConversation) => void,
    onStatus?: (status: RealtimeStatus) => void,
  ): Unsubscribe;
  openConversation(input: OpenConversationInput): Promise<ChatConversation>;
  listMessages(conversationId: string): Promise<ChatMessage[]>;
  observeMessages(
    conversationId: string,
    listener: (message: ChatMessage) => void,
    onStatus?: (status: RealtimeStatus) => void,
  ): Unsubscribe;
  sendMessage(input: SendMessageInput): Promise<ChatMessage>;
}
