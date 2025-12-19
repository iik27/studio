
'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, CreditCard, Users, Package } from "lucide-react";
import { useMemo } from 'react';
import type { Sale } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';

interface StatsCardsProps {
  sales: Sale[];
}

export default function StatsCards({ sales }: StatsCardsProps) {
  const stats = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    const firstDayOfCurrentMonth = new Date(currentYear, currentMonth, 1);
    const firstDayOfLastMonth = new Date(currentYear, currentMonth - 1, 1);
    const firstDayOfTwoMonthsAgo = new Date(currentYear, currentMonth - 2, 1);

    const totalRevenue = sales.reduce((acc, sale) => acc + sale.total, 0);
    const totalSalesCount = sales.length;

    const revenueThisMonth = sales
        .filter(s => new Date(s.timestamp) >= firstDayOfCurrentMonth)
        .reduce((acc, s) => acc + s.total, 0);

    const revenueLastMonth = sales
        .filter(s => new Date(s.timestamp) >= firstDayOfLastMonth && new Date(s.timestamp) < firstDayOfCurrentMonth)
        .reduce((acc, s) => acc + s.total, 0);

    const revenueChange = revenueLastMonth > 0 
        ? ((revenueThisMonth - revenueLastMonth) / revenueLastMonth) * 100 
        : revenueThisMonth > 0 ? 100 : 0;

    const totalProductsSold = sales.reduce((acc, sale) => {
      return acc + sale.items.reduce((itemAcc, orderItem) => {
        if (orderItem.item.type === 'product') {
          return itemAcc + orderItem.quantity;
        }
        if (orderItem.item.type === 'bundle' && orderItem.selectedBundleProducts) {
          const bundleProductCount = Object.values(orderItem.selectedBundleProducts)
            .flatMap(category => Object.values(category))
            .reduce((count, { quantity }) => count + quantity, 0);
          return itemAcc + (bundleProductCount * orderItem.quantity);
        }
        return itemAcc;
      }, 0);
    }, 0);

    return [
      {
        title: "Total Pendapatan",
        value: formatCurrency(totalRevenue),
        change: `${revenueChange >= 0 ? '+' : ''}${revenueChange.toFixed(1)}% dari bulan lalu`,
        icon: DollarSign,
      },
      {
        title: "Total Penjualan",
        value: `+${totalSalesCount.toLocaleString('id-ID')}`,
        change: "+19% dari bulan lalu", // Placeholder
        icon: CreditCard,
      },
      {
        title: "Produk Terjual",
        value: `+${totalProductsSold.toLocaleString('id-ID')}`,
        change: "+180.1% dari bulan lalu", // Placeholder
        icon: Package,
      },
      {
        title: "Pelanggan Baru",
        value: "+573", // Placeholder
        change: "+201 sejak jam terakhir", // Placeholder
        icon: Users,
      },
    ];
  }, [sales]);

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
            <stat.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
            <p className="text-xs text-muted-foreground">{stat.change}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

