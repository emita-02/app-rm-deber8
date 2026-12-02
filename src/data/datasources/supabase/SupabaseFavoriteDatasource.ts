import type { Unsubscribe } from '@/domain/repositories/common';
import type { DbRecord, FavoriteDatasource } from '../DatasourceContracts';
import { requireSupabaseClient } from './supabaseClient';
import { throwIfError, toRecords, uniqueRealtimeTopic } from './query';

/** Soporta esquemas con `user_id` o con `customer_id` sin tocar las capas superiores. */
export class SupabaseFavoriteDatasource implements FavoriteDatasource {
  private userIdColumn: 'user_id' | 'customer_id' = 'user_id';

  private async withColumn<T>(operation: (column: string) => Promise<T>): Promise<T> {
    try {
      return await operation(this.userIdColumn);
    } catch (error) {
      if (this.userIdColumn === 'user_id') {
        this.userIdColumn = 'customer_id';
        return operation(this.userIdColumn);
      }
      throw error;
    }
  }

  async selectFavorites(userId: string): Promise<DbRecord[]> {
    return this.withColumn(async (column) => {
      const { data, error } = await requireSupabaseClient()
        .from('favorites')
        .select('*')
        .eq(column, userId);
      throwIfError(error);
      return toRecords(data);
    });
  }

  subscribeFavorites(userId: string, listener: (rows: DbRecord[]) => void): Unsubscribe {
    const client = requireSupabaseClient();
    const channel = client.channel(uniqueRealtimeTopic(`favorites:${userId}`));

    channel
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'favorites',
          filter: `${this.userIdColumn}=eq.${userId}`,
        },
        () => {
          void this.selectFavorites(userId)
            .then(listener)
            .catch(() => undefined);
        },
      )
      .subscribe();

    return () => {
      void client.removeChannel(channel);
    };
  }

  async insertFavorite(userId: string, productId: string): Promise<void> {
    await this.withColumn(async (column) => {
      const { error } = await requireSupabaseClient()
        .from('favorites')
        .insert({ [column]: userId, product_id: productId });
      throwIfError(error);
    });
  }

  async deleteFavorite(userId: string, productId: string): Promise<void> {
    await this.withColumn(async (column) => {
      const { error } = await requireSupabaseClient()
        .from('favorites')
        .delete()
        .eq(column, userId)
        .eq('product_id', productId);
      throwIfError(error);
    });
  }
}
