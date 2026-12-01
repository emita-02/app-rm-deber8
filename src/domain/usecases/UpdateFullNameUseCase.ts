import type { AuthRepository } from '../repositories/AuthRepository';
import type { User } from '../entities/User';

export class UpdateFullNameUseCase {
  constructor(private readonly authRepository: AuthRepository) {}

  execute(fullName: string): Promise<User> {
    const name = fullName.trim();
    if (!name) throw new Error('El nombre no puede estar vacío.');
    return this.authRepository.updateFullName(name);
  }
}
