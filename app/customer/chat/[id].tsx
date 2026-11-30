import { useLocalSearchParams } from 'expo-router';

import { RoleGate } from '@/presentation/components/RoleGate';
import { ProductChatScreen } from '@/presentation/screens/ProductChatScreen';

export default function CustomerChatRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const conversationId = Array.isArray(id) ? id[0] : (id ?? '');

  return (
    <RoleGate role="customer">
      {() => <ProductChatScreen conversationId={conversationId} />}
    </RoleGate>
  );
}
