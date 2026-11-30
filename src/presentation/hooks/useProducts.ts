import { useCallback, useEffect, useState } from 'react';

import { container } from '@/di/container';
import type { Product } from '@/domain/entities/Product';
import { errorMessage } from '../utils/errors';

interface ProductsState {
  products: Product[];
  loading: boolean;
  error: string | null;
}

export function useProducts() {
  const [state, setState] = useState<ProductsState>({
    products: [],
    loading: true,
    error: null,
  });

  const load = useCallback(async () => {
    try {
      const result = await container.useCases.listProducts.execute();
      setState({ products: result, loading: false, error: null });
    } catch (caught) {
      setState((current) => ({ ...current, error: errorMessage(caught), loading: false }));
    }
  }, []);

  const refresh = useCallback(async () => {
    setState((current) => ({ ...current, loading: true }));
    await load();
  }, [load]);

  useEffect(() => {
    void load();
  }, [load]);

  return { products: state.products, loading: state.loading, error: state.error, refresh };
}
