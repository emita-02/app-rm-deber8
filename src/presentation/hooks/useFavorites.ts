import { useCallback, useEffect, useState } from 'react';

import { container } from '@/di/container';
import { errorMessage } from '../utils/errors';

interface FavoritesState {
  id: string;
  favoriteIds: string[];
  loading: boolean;
  error: string | null;
}

export function useFavorites(userId?: string) {
  const key = userId ?? '';
  const [state, setState] = useState<FavoritesState>({
    id: key,
    favoriteIds: [],
    loading: !!userId,
    error: null,
  });

  const load = useCallback(async () => {
    if (!userId) return;
    try {
      const favorites = await container.useCases.listFavorites.execute(userId);
      setState((current) =>
        current.id === userId
          ? {
              ...current,
              favoriteIds: favorites.map((favorite) => favorite.productId),
              loading: false,
              error: null,
            }
          : current,
      );
    } catch (caught) {
      setState((current) =>
        current.id === userId
          ? { ...current, error: errorMessage(caught), loading: false }
          : current,
      );
    }
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    let active = true;
    void load();

    const unsubscribe = container.useCases.observeFavorites.execute(userId, (favorites) => {
      if (!active) return;
      setState((current) =>
        current.id === userId
          ? { ...current, favoriteIds: favorites.map((favorite) => favorite.productId) }
          : current,
      );
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [load, userId]);

  const current: FavoritesState =
    state.id === key ? state : { id: key, favoriteIds: [], loading: !!userId, error: null };

  const toggle = useCallback(
    async (productId: string) => {
      if (!userId) return false;
      const wasActive = current.favoriteIds.includes(productId);
      setState((prevState) =>
        prevState.id === userId
          ? {
              ...prevState,
              favoriteIds: wasActive
                ? prevState.favoriteIds.filter((id) => id !== productId)
                : [...prevState.favoriteIds, productId],
            }
          : prevState,
      );
      try {
        const active = await container.useCases.toggleFavorite.execute(userId, productId);
        setState((prevState) =>
          prevState.id === userId
            ? {
                ...prevState,
                favoriteIds: active
                  ? prevState.favoriteIds.includes(productId)
                    ? prevState.favoriteIds
                    : [...prevState.favoriteIds, productId]
                  : prevState.favoriteIds.filter((id) => id !== productId),
              }
            : prevState,
        );
        return active;
      } catch (caught) {
        setState((prevState) =>
          prevState.id === userId
            ? {
                ...prevState,
                favoriteIds: wasActive
                  ? [...prevState.favoriteIds, productId]
                  : prevState.favoriteIds.filter((id) => id !== productId),
                error: errorMessage(caught),
              }
            : prevState,
        );
        return wasActive;
      }
    },
    [current.favoriteIds, userId],
  );

  return {
    favoriteIds: current.favoriteIds,
    loading: current.loading,
    error: current.error,
    toggle,
    isFavorite: (id: string) => current.favoriteIds.includes(id),
  };
}
