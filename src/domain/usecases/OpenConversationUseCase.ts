import type { ChatConversation } from '../entities/ChatConversation';
import type { ChatRealtimeRepository, OpenConversationInput } from '../repositories/ChatRealtimeRepository';

/** Reutiliza la conversación del producto o la crea si es la primera consulta. */
export class OpenConversationUseCase {
  constructor(private readonly chatRepository: ChatRealtimeRepository) {}

  async execute(input: OpenConversationInput): Promise<ChatConversation> {
    return this.chatRepository.openConversation(input);
  }
}
