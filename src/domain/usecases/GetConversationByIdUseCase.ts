import type { ChatConversation } from '../entities/ChatConversation';
import type { ChatRealtimeRepository } from '../repositories/ChatRealtimeRepository';

export class GetConversationByIdUseCase {
  constructor(private readonly chatRepository: ChatRealtimeRepository) {}

  async execute(id: string): Promise<ChatConversation | null> {
    return this.chatRepository.getConversationById(id);
  }
}
