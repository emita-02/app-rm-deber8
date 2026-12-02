import type { RealtimeStatus, Unsubscribe } from '@/domain/repositories/common';
import type { UserRole } from '@/domain/entities/User';

/** Registro crudo devuelto por cualquier proveedor (Supabase, Appwrite, local...). */
export type DbRecord = Record<string, unknown>;

export interface ProductDatasource {
  selectProducts(): Promise<DbRecord[]>;
  selectProductById(id: string): Promise<DbRecord | null>;
}

export interface FavoriteDatasource {
  selectFavorites(userId: string): Promise<DbRecord[]>;
  subscribeFavorites(userId: string, listener: (rows: DbRecord[]) => void): Unsubscribe;
  insertFavorite(userId: string, productId: string): Promise<void>;
  deleteFavorite(userId: string, productId: string): Promise<void>;
}

export interface InsertConversationInput {
  customerId: string;
  vendorId: string;
  productId: string;
  /** Nombre del vendedor disponible en el producto; se usa si profiles no responde. */
  vendorName?: string;
}

export interface InsertMessageInput {
  conversationId: string;
  senderId: string;
  senderRole: UserRole;
  content: string;
}

export interface ChatDatasource {
  selectConversations(userId: string, role: UserRole): Promise<DbRecord[]>;
  selectConversationById(id: string): Promise<DbRecord | null>;
  selectProfileNames?(userIds: string[]): Promise<Record<string, string>>;
  subscribeConversations(
    userId: string,
    role: UserRole,
    listener: (row: DbRecord) => void,
    onStatus?: (status: RealtimeStatus) => void,
  ): Unsubscribe;
  insertConversation(input: InsertConversationInput): Promise<DbRecord>;
  selectMessages(conversationId: string): Promise<DbRecord[]>;
  subscribeMessages(
    conversationId: string,
    listener: (row: DbRecord) => void,
    onStatus?: (status: RealtimeStatus) => void,
  ): Unsubscribe;
  insertMessage(input: InsertMessageInput): Promise<DbRecord>;
}
