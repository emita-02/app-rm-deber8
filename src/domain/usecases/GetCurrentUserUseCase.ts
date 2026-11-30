import type { AuthRepository } from '../repositories/AuthRepository';
import type { User } from '../entities/User';

export class GetCurrentUserUseCase {
  constructor(private readonly authRepository: AuthRepository) {}

  async execute(): Promise<User | null> {
    return this.authRepository.getCurrentUser();
  }
}
