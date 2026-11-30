import { useLocalSearchParams } from 'expo-router';

import { RoleGate } from '@/presentation/components/RoleGate';
import { ProductChatScreen } from '@/presentation/screens/ProductChatScreen';

export default function VendorChatRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const conversationId = Array.isArray(id) ? id[0] : (id ?? '');

  return (
    <RoleGate role="vendor">
      {() => <ProductChatScreen conversationId={conversationId} />}
    </RoleGate>
  );
}
