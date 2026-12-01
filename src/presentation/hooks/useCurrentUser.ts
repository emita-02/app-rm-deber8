import { useEffect, useState } from 'react';

import { container } from '@/di/container';
import type { User } from '@/domain/entities/User';
import { errorMessage } from '../utils/errors';

export function useCurrentUser() {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;
    void container.useCases.getCurrentUser.execute().then(
      (current) => {
        if (!active) return;
        setUser(current);
        setReady(true);
      },
      (caught: unknown) => {
        if (!active) return;
        setError(errorMessage(caught));
        setReady(true);
      },
    );
    void Promise.resolve()
      .then(() => {
        if (!active) return;
        unsubscribe = container.useCases.observeCurrentUser.execute((current) => {
          if (!active) return;
          setUser(current);
          if (current) setError(null);
          setReady(true);
        });
      })
      .catch((caught: unknown) => {
        if (!active) return;
        setError(errorMessage(caught));
        setReady(true);
      });

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  return { user, ready, error };
}
