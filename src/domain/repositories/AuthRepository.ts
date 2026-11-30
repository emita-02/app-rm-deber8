import type { Unsubscribe } from './common';
import type { User, UserRole } from '../entities/User';

export interface AuthRepository {
  getCurrentUser(): Promise<User | null>;
  observeCurrentUser(listener: (user: User | null) => void): Unsubscribe;
  loginWithRole(role: UserRole, name?: string): Promise<User>;
  logout(): Promise<void>;
}
