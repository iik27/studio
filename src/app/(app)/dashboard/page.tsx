'use client';

import { useState, useMemo } from 'react';
import { DateRange } from 'react-day-picker';
import { subDays } from 'date-fns';

import StatsCards from '@/components/dashboard/stats-cards';
import SalesChart from '@/components/dashboard/sales-chart';
import RecentSales from '@/components/dashboard/recent-sales';
import { useData } from '@/context/data-context';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function DashboardPage() {
  const { sales } = useData();

  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: subDays(new Date(), 29),
    to: new Date(),
  });

  const filteredSales = useMemo(() => {
    if (!dateRange || !dateRange.from) {
      return sales; // Return all sales if no date range is selected
    }
    const fromDate = new Date(dateRange.from);
    fromDate.setHours(0, 0, 0, 0);

    const toDate = dateRange.to ? new Date(dateRange.to) : new Date(dateRange.from);
    toDate.setHours(23, 59, 59, 999);

    return sales.filter(s => {
      const saleDate = new Date(s.timestamp);
      return saleDate >= fromDate && saleDate <= toDate;
    });
  }, [sales, dateRange]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Dasbor</h1>
        <DateRangePicker date={dateRange} setDate={setDateRange} />
      </div>
      
      <StatsCards sales={filteredSales} />

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        <SalesChart sales={filteredSales} dateRange={dateRange} />
        <RecentSales sales={filteredSales} />
      </div>
    </div>
  );
}
