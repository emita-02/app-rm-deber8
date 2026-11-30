import type { User, UserRole } from '@/domain/entities/User';
import type { AuthRepository } from '@/domain/repositories/AuthRepository';
import type { Unsubscribe } from '@/domain/repositories/common';

/**
 * Sesión local por rol. El proyecto no usa Supabase Auth: el ingreso es
 * electivo (cliente/vendedor) y se mantiene en memoria durante la sesión.
 */
export class AuthRepositoryImpl implements AuthRepository {
  private currentUser: User | null = null;
  private listeners = new Set<(user: User | null) => void>();

  private notify(): void {
    const snapshot = this.currentUser ? { ...this.currentUser } : null;
    this.listeners.forEach((listener) => listener(snapshot));
  }

  async getCurrentUser(): Promise<User | null> {
    return this.currentUser ? { ...this.currentUser } : null;
  }

  observeCurrentUser(listener: (user: User | null) => void): Unsubscribe {
    this.listeners.add(listener);
    listener(this.currentUser ? { ...this.currentUser } : null);
    return () => this.listeners.delete(listener);
  }

  async loginWithRole(role: UserRole, name?: string): Promise<User> {
    const defaultId = role === 'vendor' ? 'vendedor-demo' : 'cliente-demo';
    const envId =
      role === 'vendor'
        ? process.env.EXPO_PUBLIC_VENDOR_ID
        : process.env.EXPO_PUBLIC_CUSTOMER_ID;
    this.currentUser = {
      id: envId?.trim() || defaultId,
      name: name?.trim() || (role === 'vendor' ? 'Vendedora Mágica' : 'Cliente Mágico'),
      role,
    };
    this.notify();
    return { ...this.currentUser };
  }

  async logout(): Promise<void> {
    this.currentUser = null;
    this.notify();
  }
}
