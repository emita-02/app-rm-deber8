import { RoleGate } from '@/presentation/components/RoleGate';
import { VendorInboxScreen } from '@/presentation/screens/VendorInboxScreen';

export default function VendorHome() {
  return <RoleGate role="vendor">{(user) => <VendorInboxScreen user={user} />}</RoleGate>;
}
