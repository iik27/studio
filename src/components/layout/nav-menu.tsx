"use client";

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
} from 'lucide-react';

const navItems: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, role: ['admin'] },
  { href: '/pos', label: 'POS', icon: ShoppingCart, role: ['admin', 'cashier'] },
  { href: '/products', label: 'Products', icon: Package, role: ['admin'] },
  { href: '/vouchers', label: 'Vouchers', icon: Ticket, role: ['admin'] },
  { href: '/history', label: 'Sales History', icon: History, role: ['admin'] },
  { href: '/settings', label: 'Settings', icon: Settings, role: ['admin'] },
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
            isActive={pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href))}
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
