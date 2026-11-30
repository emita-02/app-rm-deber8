import type { Favorite } from '../entities/Favorite';
import type { Unsubscribe } from './common';

export interface FavoriteRepository {
  listFavorites(userId: string): Promise<Favorite[]>;
  observeFavorites(userId: string, listener: (favorites: Favorite[]) => void): Unsubscribe;
  add(userId: string, productId: string): Promise<void>;
  remove(userId: string, productId: string): Promise<void>;
}
