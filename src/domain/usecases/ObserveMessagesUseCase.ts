import type { ChatMessage } from '../entities/ChatMessage';
import type { RealtimeStatus, Unsubscribe } from '../repositories/common';
import type { ChatRealtimeRepository } from '../repositories/ChatRealtimeRepository';

export class ObserveMessagesUseCase {
  constructor(private readonly chatRepository: ChatRealtimeRepository) {}

  execute(
    conversationId: string,
    listener: (message: ChatMessage) => void,
    onStatus?: (status: RealtimeStatus) => void,
  ): Unsubscribe {
    return this.chatRepository.observeMessages(conversationId, listener, onStatus);
  }
}
