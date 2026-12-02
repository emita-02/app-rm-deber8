import type { AuthChangeEvent, Session } from '@supabase/supabase-js';
import type { User } from '@/domain/entities/User';
import type { AuthRepository } from '@/domain/repositories/AuthRepository';
import type { Unsubscribe } from '@/domain/repositories/common';
import { requireSupabaseClient } from '@/data/datasources/supabase/supabaseClient';
import { throwIfError } from '@/data/datasources/supabase/query';

const PROFILE_COLUMNS = 'id, email, full_name, role';

export class AuthRepositoryImpl implements AuthRepository {
  private currentUser: User | null = null;
  private readonly listeners = new Set<(user: User | null) => void>();
  private authSubscription?: { unsubscribe: () => void };

  private notify(): void {
    const snapshot = this.currentUser ? { ...this.currentUser } : null;
    this.listeners.forEach((listener) => listener(snapshot));
  }

  private setCurrentUser(user: User | null): void {
    this.currentUser = user;
    this.notify();
  }

  private async ensureProfile(session: Session): Promise<void> {
    const client = requireSupabaseClient();
    const { data: existing, error: selectError } = await client
      .from('profiles')
      .select('id')
      .eq('id', session.user.id)
      .maybeSingle();
    throwIfError(selectError);

    if (!existing) {
      const metadata = session.user.user_metadata ?? {};
      const fullName =
        typeof metadata.full_name === 'string' && metadata.full_name.trim()
          ? metadata.full_name.trim()
          : (session.user.email?.split('@')[0] ?? 'Cliente');

      const { error: insertError } = await client.from('profiles').insert({
        id: session.user.id,
        email: (session.user.email ?? '').toLowerCase(),
        full_name: fullName,
        role: 'customer',
      });
      throwIfError(insertError);
    }
  }

  private async profileFor(authUserId: string, authEmail?: string): Promise<User> {
    const { data, error } = await requireSupabaseClient()
      .from('profiles')
      .select(PROFILE_COLUMNS)
      .eq('id', authUserId)
      .maybeSingle();
    throwIfError(error);
    if (!data) {
      throw new Error('No encontramos tu perfil. Contacta con la tienda para recibir ayuda.');
    }

    const role: unknown = data.role;
    if (role !== 'customer' && role !== 'vendor') {
      throw new Error('El perfil no tiene un rol de cliente o vendedor válido.');
    }
    return {
      id: String(data.id),
      email: typeof data.email === 'string' ? data.email : (authEmail ?? ''),
      name: typeof data.full_name === 'string' ? data.full_name : '',
      role,
    };
  }

  private async updateFromSession(session: Session | null): Promise<void> {
    if (!session) {
      this.setCurrentUser(null);
      return;
    }
    await this.ensureProfile(session);
    this.setCurrentUser(await this.profileFor(session.user.id, session.user.email));
  }

  async getCurrentUser(): Promise<User | null> {
    const { data, error } = await requireSupabaseClient().auth.getSession();
    throwIfError(error);
    await this.updateFromSession(data.session);
    return this.currentUser ? { ...this.currentUser } : null;
  }

  observeCurrentUser(listener: (user: User | null) => void): Unsubscribe {
    const client = requireSupabaseClient();
    this.listeners.add(listener);
    if (!this.authSubscription) {
      const { data } = client.auth.onAuthStateChange(
        (event: AuthChangeEvent, session: Session | null) => {
          if (!session) {
            this.setCurrentUser(null);
            return;
          }
          if (
            event === 'INITIAL_SESSION' ||
            event === 'SIGNED_IN' ||
            event === 'USER_UPDATED' ||
            event === 'PASSWORD_RECOVERY'
          ) {
            void this.updateFromSession(session).catch((error: unknown) => {
              console.error('No se pudo cargar el perfil de Supabase:', error);
              this.setCurrentUser(null);
            });
          }
        },
      );
      this.authSubscription = data.subscription;
    }
    if (this.currentUser) listener({ ...this.currentUser });
    return () => {
      this.listeners.delete(listener);
      if (this.listeners.size === 0) {
        this.authSubscription?.unsubscribe();
        this.authSubscription = undefined;
      }
    };
  }

  async signIn(email: string, password: string): Promise<User> {
    const client = requireSupabaseClient();
    const { data, error } = await client.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    throwIfError(error);
    if (!data.user) throw new Error('Supabase no devolvió una cuenta autenticada.');
    if (data.session) {
      await this.ensureProfile(data.session);
    }
    const user = await this.profileFor(data.user.id, data.user.email);
    this.setCurrentUser(user);
    return { ...user };
  }

  async signUp(input: { fullName: string; email: string; password: string }): Promise<User | null> {
    const client = requireSupabaseClient();
    const { data, error } = await client.auth.signUp({
      email: input.email.trim().toLowerCase(),
      password: input.password,
      options: {
        data: { full_name: input.fullName.trim(), role: 'customer' },
        emailRedirectTo: 'regalosmagicos://auth/callback',
      },
    });
    throwIfError(error);
    if (!data.user) throw new Error('Supabase no devolvió la cuenta recién creada.');

    if (!data.session) {
      this.setCurrentUser(null);
      return null;
    }

    await this.ensureProfile(data.session);
    const user = await this.profileFor(data.user.id, data.user.email);
    this.setCurrentUser(user);
    return { ...user };
  }

  async resetPassword(email: string, redirectTo: string): Promise<void> {
    const { error } = await requireSupabaseClient().auth.resetPasswordForEmail(
      email.trim().toLowerCase(),
      { redirectTo },
    );
    throwIfError(error);
  }

  async setRecoverySession(accessToken: string, refreshToken: string): Promise<void> {
    const { data, error } = await requireSupabaseClient().auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });
    throwIfError(error);
    await this.updateFromSession(data.session);
  }

  async exchangeRecoveryCode(code: string): Promise<void> {
    const { data, error } = await requireSupabaseClient().auth.exchangeCodeForSession(code);
    throwIfError(error);
    await this.updateFromSession(data.session);
  }

  async updateFullName(fullName: string): Promise<User> {
    const user = await this.requireCurrentUser();
    const { error } = await requireSupabaseClient()
      .from('profiles')
      .update({ full_name: fullName.trim() })
      .eq('id', user.id)
      .select('id')
      .single();
    throwIfError(error);

    const updatedUser = { ...user, name: fullName.trim() };
    this.setCurrentUser(updatedUser);
    return { ...updatedUser };
  }

  async updatePassword(password: string): Promise<void> {
    const { error } = await requireSupabaseClient().auth.updateUser({ password });
    throwIfError(error);
  }

  private async requireCurrentUser(): Promise<User> {
    const user = this.currentUser ?? (await this.getCurrentUser());
    if (!user) throw new Error('Inicia sesión para editar tu perfil.');
    return user;
  }

  async logout(): Promise<void> {
    const { error } = await requireSupabaseClient().auth.signOut();
    throwIfError(error);
    this.setCurrentUser(null);
  }
}