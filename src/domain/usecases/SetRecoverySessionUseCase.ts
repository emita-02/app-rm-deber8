import type { AuthRepository } from '../repositories/AuthRepository';

export class SetRecoverySessionUseCase {
  constructor(private readonly authRepository: AuthRepository) {}

  execute(accessToken: string, refreshToken: string): Promise<void> {
    return this.authRepository.setRecoverySession(accessToken, refreshToken);
  }
}
