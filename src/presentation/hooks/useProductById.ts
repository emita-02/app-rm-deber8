import { useEffect, useState } from 'react';

import { container } from '@/di/container';
import type { Product } from '@/domain/entities/Product';
import { errorMessage } from '../utils/errors';

interface ProductState {
  id: string;
  product: Product | null;
  loading: boolean;
  error: string | null;
}

/** Mantiene el estado asociado al id solicitado para evitar renders en cascada. */
export function useProductById(id: string) {
  const [state, setState] = useState<ProductState>({
    id,
    product: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    let active = true;

    void container.useCases.getProductById
      .execute(id)
      .then((result) => {
        if (!active) return;
        setState({
          id,
          product: result,
          loading: false,
          error: result ? null : 'No encontramos este regalo.',
        });
      })
      .catch((caught) => {
        if (!active) return;
        setState({ id, product: null, loading: false, error: errorMessage(caught) });
      });

    return () => {
      active = false;
    };
  }, [id]);

  const current: ProductState =
    state.id === id ? state : { id, product: null, loading: true, error: null };

  return { product: current.product, loading: current.loading, error: current.error };
}
