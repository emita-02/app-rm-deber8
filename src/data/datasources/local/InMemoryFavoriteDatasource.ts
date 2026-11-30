import type { Unsubscribe } from '@/domain/repositories/common';
import type { DbRecord, FavoriteDatasource } from '../DatasourceContracts';

export class InMemoryFavoriteDatasource implements FavoriteDatasource {
  private rows: DbRecord[] = [];
  private listeners = new Set<(rows: DbRecord[]) => void>();

  private notify(userId: string): void {
    const snapshot = this.rows.filter((row) => row.user_id === userId);
    this.listeners.forEach((listener) => listener(snapshot));
  }

  async selectFavorites(userId: string): Promise<DbRecord[]> {
    return this.rows.filter((row) => row.user_id === userId).map((row) => ({ ...row }));
  }

  subscribeFavorites(userId: string, listener: (rows: DbRecord[]) => void): Unsubscribe {
    const wrapped = (rows: DbRecord[]) => {
      if (rows.some((row) => row.user_id === userId) || rows.length === 0) {
        listener(rows);
      }
    };
    this.listeners.add(wrapped);
    return () => this.listeners.delete(wrapped);
  }

  async insertFavorite(userId: string, productId: string): Promise<void> {
    if (this.rows.some((row) => row.user_id === userId && row.product_id === productId)) return;
    this.rows.push({
      id: `fav-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      user_id: userId,
      product_id: productId,
      created_at: new Date().toISOString(),
    });
    this.notify(userId);
  }

  async deleteFavorite(userId: string, productId: string): Promise<void> {
    this.rows = this.rows.filter(
      (row) => !(row.user_id === userId && row.product_id === productId),
    );
    this.notify(userId);
  }
}
