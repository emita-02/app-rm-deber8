import type { ChatConversation } from '../entities/ChatConversation';
import type { UserRole } from '../entities/User';
import type { RealtimeStatus, Unsubscribe } from '../repositories/common';
import type { ChatRealtimeRepository } from '../repositories/ChatRealtimeRepository';

export class ObserveConversationsUseCase {
  constructor(private readonly chatRepository: ChatRealtimeRepository) {}

  execute(
    userId: string,
    role: UserRole,
    listener: (conversation: ChatConversation) => void,
    onStatus?: (status: RealtimeStatus) => void,
  ): Unsubscribe {
    return this.chatRepository.observeConversations(userId, role, listener, onStatus);
  }
}
