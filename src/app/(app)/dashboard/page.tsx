'use client';

import { useMemo } from 'react';

import StatsCards from '@/components/dashboard/stats-cards';
import SalesChart from '@/components/dashboard/sales-chart';
import RecentSales from '@/components/dashboard/recent-sales';
import { useData } from '@/context/data-context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function DashboardPage() {
  const { sales } = useData();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Dasbor</h1>
      </div>
      
      <StatsCards sales={sales} />

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        <SalesChart sales={sales} />
        <RecentSales sales={sales} />
      </div>
    </div>
  );
}
