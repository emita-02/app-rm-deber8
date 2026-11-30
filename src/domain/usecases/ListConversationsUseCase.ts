import type { ChatConversation } from '../entities/ChatConversation';
import type { UserRole } from '../entities/User';
import type { ChatRealtimeRepository } from '../repositories/ChatRealtimeRepository';

export class ListConversationsUseCase {
  constructor(private readonly chatRepository: ChatRealtimeRepository) {}

  async execute(userId: string, role: UserRole): Promise<ChatConversation[]> {
    return this.chatRepository.listConversations(userId, role);
  }
}
