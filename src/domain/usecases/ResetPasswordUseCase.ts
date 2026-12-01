import type { AuthRepository } from '../repositories/AuthRepository';

export class ResetPasswordUseCase {
  constructor(private readonly authRepository: AuthRepository) {}

  execute(email: string, redirectTo: string): Promise<void> {
    return this.authRepository.resetPassword(email.trim(), redirectTo);
  }
}
