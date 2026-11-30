import type { ChatMessage } from '../entities/ChatMessage';
import type { ChatRealtimeRepository, SendMessageInput } from '../repositories/ChatRealtimeRepository';

export class SendMessageUseCase {
  constructor(private readonly chatRepository: ChatRealtimeRepository) {}

  async execute(input: SendMessageInput): Promise<ChatMessage> {
    const content = input.content.trim();
    if (!content) {
      throw new Error('El mensaje no puede estar vacío.');
    }
    return this.chatRepository.sendMessage({ ...input, content });
  }
}
