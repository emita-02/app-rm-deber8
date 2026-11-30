import { useLocalSearchParams } from 'expo-router';

import { RoleGate } from '@/presentation/components/RoleGate';
import { ProductDetailScreen } from '@/presentation/screens/ProductDetailScreen';

export default function ProductDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <RoleGate role="customer">
      {() => <ProductDetailScreen productId={Array.isArray(id) ? id[0] : (id ?? '')} />}
    </RoleGate>
  );
}
