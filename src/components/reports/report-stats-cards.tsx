
'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, ShoppingCart, Users, Package } from "lucide-react";
import { useMemo } from 'react';
import type { Sale } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';

interface ReportStatsCardsProps {
  sales: Sale[];
}

export default function ReportStatsCards({ sales }: ReportStatsCardsProps) {
  const stats = useMemo(() => {
    const totalRevenue = sales.reduce((acc, sale) => acc + sale.total, 0);
    const totalTransactions = sales.length;

    const allSoldItems = sales.flatMap(sale => sale.items.filter(item => !item.isFreebie));
    const totalItemsSoldCount = allSoldItems.reduce((acc, item) => acc + item.quantity, 0);
    
    const uniqueProductsSold = new Set(allSoldItems.map(item => item.item.id)).size;

    const avgItemsPerTransaction = totalTransactions > 0 ? totalItemsSoldCount / totalTransactions : 0;

    return [
      {
        title: "Total Pendapatan",
        value: formatCurrency(totalRevenue),
        icon: DollarSign,
        description: "Pendapatan dari penjualan produk.",
      },
      {
        title: "Total Transaksi",
        value: `${totalTransactions.toLocaleString('id-ID')}`,
        icon: ShoppingCart,
        description: "Jumlah transaksi yang berhasil.",
      },
      {
        title: "Produk Unik Terjual",
        value: `${uniqueProductsSold.toLocaleString('id-ID')}`,
        icon: Package,
        description: "Jumlah jenis produk berbeda yang terjual.",
      },
      {
        title: "Rata-rata Item/Transaksi",
        value: avgItemsPerTransaction.toFixed(2),
        icon: Users,
        description: "Rata-rata jumlah item per transaksi.",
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
            <p className="text-xs text-muted-foreground">{stat.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
