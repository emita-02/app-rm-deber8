import type { Favorite } from '@/domain/entities/Favorite';
import type { DbRecord } from '../datasources/DatasourceContracts';
import { readDate, readString } from './RecordReader';

export class FavoriteMapper {
  static toDomain(row: DbRecord): Favorite {
    return {
      id: readString(row, ['id']) || undefined,
      userId: readString(row, ['user_id', 'customer_id', 'userId']),
      productId: readString(row, ['product_id', 'productId']),
      createdAt: readDate(row, ['created_at', 'createdAt']),
    };
  }
}
