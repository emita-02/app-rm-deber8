import type { FavoriteRepository } from '../repositories/FavoriteRepository';

export class ToggleFavoriteUseCase {
  constructor(private readonly favoriteRepository: FavoriteRepository) {}

  /** Devuelve true si el producto quedó marcado como favorito. */
  async execute(userId: string, productId: string): Promise<boolean> {
    const favorites = await this.favoriteRepository.listFavorites(userId);
    const exists = favorites.some((favorite) => favorite.productId === productId);

    if (exists) {
      await this.favoriteRepository.remove(userId, productId);
      return false;
    }

    await this.favoriteRepository.add(userId, productId);
    return true;
  }
}
