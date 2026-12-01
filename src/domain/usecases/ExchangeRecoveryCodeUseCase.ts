import type { AuthRepository } from '../repositories/AuthRepository';

export class ExchangeRecoveryCodeUseCase {
  constructor(private readonly authRepository: AuthRepository) {}

  execute(code: string): Promise<void> {
    return this.authRepository.exchangeRecoveryCode(code);
  }
}
