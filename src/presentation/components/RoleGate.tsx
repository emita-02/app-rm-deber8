import { useRouter } from 'expo-router';
import { useEffect, type ReactNode } from 'react';

import type { User, UserRole } from '@/domain/entities/User';
import { useCurrentUser } from '../hooks/useCurrentUser';

interface RoleGateProps {
  role?: UserRole;
  children: (user: User) => ReactNode;
}

/** Protege las rutas por rol sin acoplar las pantallas a la navegación. */
export function RoleGate({ role, children }: RoleGateProps) {
  const router = useRouter();
  const { user, ready } = useCurrentUser();
  const allowed = !!user && (!role || user.role === role);

  useEffect(() => {
    if (ready && !allowed) router.replace('/');
  }, [allowed, ready, router]);

  if (!ready || !allowed) return null;
  return <>{children(user)}</>;
}
