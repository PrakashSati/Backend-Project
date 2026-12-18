import { LayoutDashboard, Users, Package, Receipt, MessageSquare, Building2, CreditCard, UserCog } from 'lucide-react';
import DashboardShell from './DashboardShell';

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/members', label: 'Members', icon: Users },
  { to: '/admin/plans', label: 'Plans', icon: Package },
  { to: '/admin/orders', label: 'Orders', icon: Receipt },
  { to: '/admin/enquiries', label: 'Enquiries', icon: MessageSquare },
  { to: '/admin/partners', label: 'Partners', icon: Building2 },
  { to: '/admin/card-designs', label: 'Card designs', icon: CreditCard },
  { to: '/admin/leadership', label: 'Leadership', icon: UserCog },
];

export default function AdminLayout() {
  return <DashboardShell nav={NAV} label="Admin Panel" />;
}
