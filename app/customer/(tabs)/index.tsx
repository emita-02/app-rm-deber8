import { RoleGate } from '@/presentation/components/RoleGate';
import { CatalogScreen } from '@/presentation/screens/CatalogScreen';

export default function CustomerHome() {
  return <RoleGate role="customer">{(user) => <CatalogScreen user={user} />}</RoleGate>;
}
