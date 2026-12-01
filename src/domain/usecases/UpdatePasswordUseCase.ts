import type { AuthRepository } from '../repositories/AuthRepository';
import { assertValidPassword } from '../validation/PasswordPolicy';

export class UpdatePasswordUseCase {
  constructor(private readonly authRepository: AuthRepository) {}

  execute(password: string): Promise<void> {
    assertValidPassword(password);
    return this.authRepository.updatePassword(password);
  }
}
