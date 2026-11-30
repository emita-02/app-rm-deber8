import type { AuthRepository } from '../repositories/AuthRepository';
import type { Unsubscribe } from '../repositories/common';
import type { User } from '../entities/User';

export class ObserveCurrentUserUseCase {
  constructor(private readonly authRepository: AuthRepository) {}

  execute(listener: (user: User | null) => void): Unsubscribe {
    return this.authRepository.observeCurrentUser(listener);
  }
}
