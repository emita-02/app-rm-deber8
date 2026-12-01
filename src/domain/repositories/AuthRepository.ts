import type { Unsubscribe } from './common';
import type { User } from '../entities/User';

export interface AuthRepository {
  getCurrentUser(): Promise<User | null>;
  observeCurrentUser(listener: (user: User | null) => void): Unsubscribe;
  signIn(email: string, password: string): Promise<User>;
  signUp(input: { fullName: string; email: string; password: string }): Promise<User | null>;
  resetPassword(email: string, redirectTo: string): Promise<void>;
  setRecoverySession(accessToken: string, refreshToken: string): Promise<void>;
  exchangeRecoveryCode(code: string): Promise<void>;
  updateFullName(fullName: string): Promise<User>;
  updatePassword(password: string): Promise<void>;
  logout(): Promise<void>;
}
