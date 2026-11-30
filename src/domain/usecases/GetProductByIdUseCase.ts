import type { Product } from '../entities/Product';
import type { ProductRepository } from '../repositories/ProductRepository';

export class GetProductByIdUseCase {
  constructor(private readonly productRepository: ProductRepository) {}

  async execute(id: string): Promise<Product | null> {
    return this.productRepository.getProductById(id);
  }
}
