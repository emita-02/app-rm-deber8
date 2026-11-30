import type { Favorite } from '@/domain/entities/Favorite';
import type { FavoriteRepository } from '@/domain/repositories/FavoriteRepository';
import type { Unsubscribe } from '@/domain/repositories/common';
import type { DbRecord, FavoriteDatasource } from '../datasources/DatasourceContracts';
import { FavoriteMapper } from '../mappers/FavoriteMapper';

export class FavoritesRepositoryImpl implements FavoriteRepository {
  constructor(private readonly datasource: FavoriteDatasource) {}

  async listFavorites(userId: string): Promise<Favorite[]> {
    const rows = await this.datasource.selectFavorites(userId);
    return rows.map(FavoriteMapper.toDomain);
  }

  observeFavorites(userId: string, listener: (favorites: Favorite[]) => void): Unsubscribe {
    const adapter = (rows: DbRecord[]) => listener(rows.map(FavoriteMapper.toDomain));
    return this.datasource.subscribeFavorites(userId, adapter);
  }

  async add(userId: string, productId: string): Promise<void> {
    await this.datasource.insertFavorite(userId, productId);
  }

  async remove(userId: string, productId: string): Promise<void> {
    await this.datasource.deleteFavorite(userId, productId);
  }
}
