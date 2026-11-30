import type { Favorite } from '../entities/Favorite';
import type { FavoriteRepository } from '../repositories/FavoriteRepository';

export class ListFavoritesUseCase {
  constructor(private readonly favoriteRepository: FavoriteRepository) {}

  async execute(userId: string): Promise<Favorite[]> {
    return this.favoriteRepository.listFavorites(userId);
  }
}
