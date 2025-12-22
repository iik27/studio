'use client';

import StatsCards from '@/components/dashboard/stats-cards';
import SalesChart from '@/components/dashboard/sales-chart';
import RecentSales from '@/components/dashboard/recent-sales';
import { useData } from '@/context/data-context';
import { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function DashboardPage() {
  const { sales } = useData();
  
  const completedSales = useMemo(() => {
    return sales.filter(s => s.status === 'Completed');
  }, [sales]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Dasbor</h1>
      </div>
      
      <StatsCards sales={completedSales} />

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        <SalesChart sales={completedSales} />
        <RecentSales sales={completedSales} />
      </div>
    </div>
  );
}
