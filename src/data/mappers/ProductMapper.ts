import type { Product } from '@/domain/entities/Product';
import type { DbRecord } from '../datasources/DatasourceContracts';
import { readBoolean, readDate, readNumber, readString } from './RecordReader';

export class ProductMapper {
  static toDomain(row: DbRecord): Product {
    return {
      id: readString(row, ['id']),
      name: readString(row, ['name', 'title', 'product_name'], 'Regalo mágico'),
      description: readString(row, ['description', 'desc', 'details']),
      price: readNumber(row, ['price', 'precio', 'amount']),
      imageUrl: readString(row, ['image_url', 'imageUrl', 'image', 'photo_url']) || undefined,
      category: readString(row, ['category', 'categoria', 'type'], 'Regalos'),
      vendorId: readString(row, ['vendor_id', 'vendorId', 'seller_id', 'user_id']),
      vendorName:
        readString(row, ['vendor_name', 'seller_name', 'vendorName', 'vendor_full_name']) ||
        undefined,
      isActive: readBoolean(row, ['is_active', 'active', 'available'], true),
      createdAt: readDate(row, ['created_at', 'createdAt']),
    };
  }

  static toDomainList(rows: DbRecord[]): Product[] {
    return rows.map(ProductMapper.toDomain);
  }
}
