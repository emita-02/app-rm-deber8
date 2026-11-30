import { RoleGate } from '@/presentation/components/RoleGate';
import { CustomerChatsScreen } from '@/presentation/screens/CustomerChatsScreen';

export default function CustomerChatsRoute() {
  return <RoleGate role="customer">{(user) => <CustomerChatsScreen user={user} />}</RoleGate>;
}
