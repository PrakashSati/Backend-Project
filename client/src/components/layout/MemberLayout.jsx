import { LayoutDashboard, CreditCard, Users, UserCog, Receipt } from 'lucide-react';
import DashboardShell from './DashboardShell';

const NAV = [
  { to: '/account', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/account/card', label: 'My Card', icon: CreditCard },
  { to: '/account/family', label: 'Family', icon: Users },
  { to: '/account/orders', label: 'Orders', icon: Receipt },
  { to: '/account/profile', label: 'Profile', icon: UserCog },
];

export default function MemberLayout() {
  return <DashboardShell nav={NAV} label="My Membership" />;
}
