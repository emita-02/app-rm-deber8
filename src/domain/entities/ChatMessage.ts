import type { UserRole } from './User';

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderRole: UserRole;
  content: string;
  createdAt: string;
  read: boolean;
  /** Mensaje optimista: todavía no confirmado por el datasource. */
  pending?: boolean;
}
