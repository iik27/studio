'use client';

import StatsCards from '@/components/dashboard/stats-cards';
import SalesChart from '@/components/dashboard/sales-chart';
import RecentSales from '@/components/dashboard/recent-sales';
import { useData } from '@/context/data-context';
import { useMemo, useState, useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function DashboardPage() {
  const { sales, products } = useData();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const completedSales = useMemo(() => {
    return sales.filter(s => s.status === 'Completed');
  }, [sales]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <h1 className="text-3xl font-bold tracking-tight">Dasbor</h1>
      </div>
      
      <StatsCards sales={completedSales} products={products} />

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        {isClient ? (
          <SalesChart sales={completedSales} />
        ) : (
          <Card className="lg:col-span-4">
             <CardHeader>
                <CardTitle>Gambaran Penjualan</CardTitle>
                <CardDescription>Pendapatan penjualan Anda selama 12 bulan terakhir.</CardDescription>
            </CardHeader>
            <CardContent className="pl-2">
                <Skeleton className="h-[300px] w-full" />
            </CardContent>
          </Card>
        )}
        <RecentSales sales={completedSales} />
      </div>
    </div>
  );
}
