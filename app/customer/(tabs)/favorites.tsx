import { RoleGate } from '@/presentation/components/RoleGate';
import { FavoritesScreen } from '@/presentation/screens/FavoritesScreen';

export default function FavoritesRoute() {
  return <RoleGate role="customer">{(user) => <FavoritesScreen user={user} />}</RoleGate>;
}
