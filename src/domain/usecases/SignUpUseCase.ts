import type { AuthRepository } from '../repositories/AuthRepository';
import type { User } from '../entities/User';
import { assertValidPassword } from '../validation/PasswordPolicy';

export interface SignUpInput {
  fullName: string;
  email: string;
  password: string;
}

export class SignUpUseCase {
  constructor(private readonly authRepository: AuthRepository) {}

  execute(input: SignUpInput): Promise<User | null> {
    const fullName = input.fullName.trim();
    const email = input.email.trim().toLowerCase();
    if (!fullName) throw new Error('Escribe tu nombre para crear la cuenta.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error('Escribe un correo electrónico válido.');
    }
    assertValidPassword(input.password);
    return this.authRepository.signUp({ fullName, email, password: input.password });
  }
}
