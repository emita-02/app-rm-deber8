import type { Product } from '@/domain/entities/Product';
import type { ProductRepository } from '@/domain/repositories/ProductRepository';
import type { ProductDatasource } from '../datasources/DatasourceContracts';
import { ProductMapper } from '../mappers/ProductMapper';

export class ProductRepositoryImpl implements ProductRepository {
  constructor(private readonly datasource: ProductDatasource) {}

  async listProducts(): Promise<Product[]> {
    const rows = await this.datasource.selectProducts();
    return ProductMapper.toDomainList(rows);
  }

  async getProductById(id: string): Promise<Product | null> {
    const row = await this.datasource.selectProductById(id);
    return row ? ProductMapper.toDomain(row) : null;
  }
}
