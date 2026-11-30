import type { Product } from '../entities/Product';
import type { ProductRepository } from '../repositories/ProductRepository';

export class ListProductsUseCase {
  constructor(private readonly productRepository: ProductRepository) {}

  async execute(): Promise<Product[]> {
    const products = await this.productRepository.listProducts();
    return products.filter((product) => product.isActive);
  }
}
