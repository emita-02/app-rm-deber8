import type { RealtimeStatus, Unsubscribe } from '@/domain/repositories/common';
import type { UserRole } from '@/domain/entities/User';
import type {
  ChatDatasource,
  DbRecord,
  InsertConversationInput,
  InsertMessageInput,
} from '../DatasourceContracts';

const NOT_CONFIGURED =
  'Appwrite todavía no está configurado. Instala el SDK y completa este adaptador; ' +
  'la UI y los casos de uso no necesitan cambios.';

/**
 * Puente de migración: misma interfaz que SupabaseChatDatasource.
 * El contenedor puede seleccionarlo con EXPO_PUBLIC_BACKEND_MODE=appwrite.
 */
export class AppwriteChatRealtimeDatasource implements ChatDatasource {
  private unavailable(): never {
    throw new Error(NOT_CONFIGURED);
  }

  async selectConversations(_userId: string, _role: UserRole): Promise<DbRecord[]> {
    return this.unavailable();
  }

  async selectConversationById(_id: string): Promise<DbRecord | null> {
    return this.unavailable();
  }

  subscribeConversations(
    _userId: string,
    _role: UserRole,
    _listener: (row: DbRecord) => void,
    _onStatus?: (status: RealtimeStatus) => void,
  ): Unsubscribe {
    return this.unavailable();
  }

  async insertConversation(_input: InsertConversationInput): Promise<DbRecord> {
    return this.unavailable();
  }

  async selectMessages(_conversationId: string): Promise<DbRecord[]> {
    return this.unavailable();
  }

  subscribeMessages(
    _conversationId: string,
    _listener: (row: DbRecord) => void,
    _onStatus?: (status: RealtimeStatus) => void,
  ): Unsubscribe {
    return this.unavailable();
  }

  async insertMessage(_input: InsertMessageInput): Promise<DbRecord> {
    return this.unavailable();
  }
}
