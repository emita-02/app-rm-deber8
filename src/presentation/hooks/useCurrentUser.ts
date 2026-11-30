import { useEffect, useState } from 'react';

import { container } from '@/di/container';
import type { User } from '@/domain/entities/User';

export function useCurrentUser() {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    void container.useCases.getCurrentUser.execute().then((current) => {
      if (!active) return;
      setUser(current);
      setReady(true);
    });

    const unsubscribe = container.useCases.observeCurrentUser.execute((current) => {
      if (!active) return;
      setUser(current);
      setReady(true);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return { user, ready };
}
