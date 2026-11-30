import type { Favorite } from '../entities/Favorite';
import type { FavoriteRepository } from '../repositories/FavoriteRepository';
import type { Unsubscribe } from '../repositories/common';

export class ObserveFavoritesUseCase {
  constructor(private readonly favoriteRepository: FavoriteRepository) {}

  execute(userId: string, listener: (favorites: Favorite[]) => void): Unsubscribe {
    return this.favoriteRepository.observeFavorites(userId, listener);
  }
}
