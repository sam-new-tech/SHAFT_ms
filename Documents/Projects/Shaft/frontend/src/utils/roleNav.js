import {
  LayoutDashboard,
  Package,
  Users,
  Building2,
  Flag,
  BarChart3,
  User,
} from 'lucide-react';

const base = [
  { label: 'Dashboard', icon: LayoutDashboard, path: 'dashboard' },
  { label: 'Packages', icon: Package, path: 'packages' },
];

export function getNavItems(role) {
  const prefix =
    role === 'driver' ? '/driver' : role === 'supervisor' ? '/supervisor' : '/manager';

  const items = base.map((i) => ({ ...i, href: `${prefix}/${i.path}` }));

  if (role === 'supervisor') {
    items.push({ label: 'Flags', icon: Flag, href: `${prefix}/flags` });
  }

  if (role === 'manager') {
    items.push(
      { label: 'Users', icon: Users, href: `${prefix}/users` },
      { label: 'Branches', icon: Building2, href: `${prefix}/branches` },
      { label: 'Flags', icon: Flag, href: `${prefix}/flags` },
      { label: 'Reports', icon: BarChart3, href: `${prefix}/reports` }
    );
  }

  items.push({ label: 'Profile', icon: User, href: `${prefix}/profile` });
  return items;
}

export function getDashboardPath(role) {
  if (role === 'driver') return '/driver/dashboard';
  if (role === 'supervisor') return '/supervisor/dashboard';
  return '/manager/dashboard';
}
