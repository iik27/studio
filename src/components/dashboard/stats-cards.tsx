
'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, CreditCard, Users, Package } from "lucide-react";
import { useMemo } from 'react';
import type { Sale } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import { ArrowDown, ArrowUp } from "lucide-react";

interface StatsCardsProps {
  currentSales: Sale[];
  previousSales: Sale[];
}

const calculateStats = (sales: Sale[]) => {
    const totalRevenue = sales.reduce((acc, sale) => acc + sale.total, 0);
    const totalSalesCount = sales.length;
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
    const averageSale = totalSalesCount > 0 ? totalRevenue / totalSalesCount : 0;
    return { totalRevenue, totalSalesCount, totalProductsSold, averageSale };
}

const calculatePercentageChange = (current: number, previous: number) => {
    if (previous === 0) {
        return current > 0 ? 100 : 0;
    }
    return ((current - previous) / previous) * 100;
};

const ChangeIndicator = ({ value }: { value: number }) => {
    if (value === 0 || !isFinite(value)) return null;

    const isPositive = value > 0;
    const color = isPositive ? 'text-green-600' : 'text-destructive';
    const Icon = isPositive ? ArrowUp : ArrowDown;

    return (
        <span className={`flex items-center text-xs font-medium ${color}`}>
            <Icon className="h-3 w-3 mr-1" />
            {Math.abs(value).toFixed(1)}% dari periode lalu
        </span>
    );
}

export default function StatsCards({ currentSales, previousSales }: StatsCardsProps) {
  const currentStats = useMemo(() => calculateStats(currentSales), [currentSales]);
  const previousStats = useMemo(() => calculateStats(previousSales), [previousSales]);
  
  const stats = [
    {
      title: "Total Pendapatan",
      value: formatCurrency(currentStats.totalRevenue),
      icon: DollarSign,
      change: calculatePercentageChange(currentStats.totalRevenue, previousStats.totalRevenue),
    },
    {
      title: "Total Penjualan",
      value: `+${currentStats.totalSalesCount.toLocaleString('id-ID')}`,
      icon: CreditCard,
      change: calculatePercentageChange(currentStats.totalSalesCount, previousStats.totalSalesCount),
    },
    {
      title: "Produk Terjual",
      value: `+${currentStats.totalProductsSold.toLocaleString('id-ID')}`,
      icon: Package,
      change: calculatePercentageChange(currentStats.totalProductsSold, previousStats.totalProductsSold),
    },
    {
      title: "Rata-rata Penjualan",
      value: formatCurrency(currentStats.averageSale),
      icon: Users,
      change: calculatePercentageChange(currentStats.averageSale, previousStats.averageSale),
    },
  ];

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
            <ChangeIndicator value={stat.change} />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
