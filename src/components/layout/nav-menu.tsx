'use client';

import { usePathname } from 'next/navigation';
import { SidebarMenu, SidebarMenuItem, SidebarMenuButton } from '@/components/ui/sidebar';
import type { NavItem } from '@/lib/types';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  History,
  Settings,
  Ticket,
  ClipboardList,
  LineChart,
} from 'lucide-react';

const navItems: NavItem[] = [
  { href: '/pos', label: 'POS', icon: ShoppingCart, role: ['admin', 'cashier'] },
  { href: '/orders', label: 'Pesanan Online', icon: ClipboardList, role: ['admin', 'cashier'] },
  { href: '/dashboard', label: 'Dasbor', icon: LayoutDashboard, role: ['admin'] },
  { href: '/products', label: 'Produk', icon: Package, role: ['admin'] },
  { href: '/vouchers', label: 'Voucher', icon: Ticket, role: ['admin'] },
  { href: '/history', label: 'Riwayat Penjualan', icon: History, role: ['admin'] },
  { href: '/reports', label: 'Laporan', icon: LineChart, role: ['admin'] },
  { href: '/settings', label: 'Pengaturan', icon: Settings, role: ['admin'] },
];

interface NavMenuProps {
  userRole: 'admin' | 'cashier';
}

export default function NavMenu({ userRole }: NavMenuProps) {
  const pathname = usePathname();

  const accessibleNavItems = navItems.filter(item => item.role.includes(userRole));

  return (
    <SidebarMenu>
      {accessibleNavItems.map((item) => (
        <SidebarMenuItem key={item.href}>
          <SidebarMenuButton
            asChild
            isActive={pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href) && item.href !== '/pos')}
            tooltip={item.label}
          >
            <a href={item.href}>
              <item.icon />
              <span>{item.label}</span>
            </a>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}
