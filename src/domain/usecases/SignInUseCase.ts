import type { AuthRepository } from '../repositories/AuthRepository';
import type { User } from '../entities/User';

export class SignInUseCase {
  constructor(private readonly authRepository: AuthRepository) {}

  execute(email: string, password: string): Promise<User> {
    return this.authRepository.signIn(email.trim(), password);
  }
}
