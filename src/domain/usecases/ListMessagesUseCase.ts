import type { ChatMessage } from '../entities/ChatMessage';
import type { ChatRealtimeRepository } from '../repositories/ChatRealtimeRepository';

export class ListMessagesUseCase {
  constructor(private readonly chatRepository: ChatRealtimeRepository) {}

  async execute(conversationId: string): Promise<ChatMessage[]> {
    return this.chatRepository.listMessages(conversationId);
  }
}
