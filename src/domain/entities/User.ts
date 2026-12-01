export type UserRole = 'customer' | 'vendor';

/** Identidad de sesión del negocio. No contiene ningún detalle de backend. */
export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}
