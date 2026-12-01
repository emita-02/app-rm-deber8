import { RoleGate } from '@/presentation/components/RoleGate';
import { ProfileScreen } from '@/presentation/screens/ProfileScreen';

export default function ProfileRoute() {
  return <RoleGate role="customer">{(user) => <ProfileScreen user={user} />}</RoleGate>;
}
