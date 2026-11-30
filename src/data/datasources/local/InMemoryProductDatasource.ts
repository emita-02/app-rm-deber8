import type { DbRecord, ProductDatasource } from '../DatasourceContracts';
import { demoProducts } from './DemoData';

/** Catálogo local usado en el modo demostración (sin red). */
export class InMemoryProductDatasource implements ProductDatasource {
  async selectProducts(): Promise<DbRecord[]> {
    return demoProducts.map((product) => ({ ...product }));
  }

  async selectProductById(id: string): Promise<DbRecord | null> {
    const product = demoProducts.find((item) => item.id === id);
    return product ? { ...product } : null;
  }
}
