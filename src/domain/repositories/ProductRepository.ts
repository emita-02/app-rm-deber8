import type { Product } from '../entities/Product';

export interface ProductRepository {
  listProducts(): Promise<Product[]>;
  getProductById(id: string): Promise<Product | null>;
}
