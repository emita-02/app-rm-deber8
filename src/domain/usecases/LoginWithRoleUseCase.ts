import type { AuthRepository } from '../repositories/AuthRepository';
import type { User, UserRole } from '../entities/User';

export class LoginWithRoleUseCase {
  constructor(private readonly authRepository: AuthRepository) {}

  async execute(role: UserRole, name?: string): Promise<User> {
    const defaultName = role === 'vendor' ? 'Vendedora Mágica' : 'Cliente Mágico';
    return this.authRepository.loginWithRole(role, name?.trim() || defaultName);
  }
}
