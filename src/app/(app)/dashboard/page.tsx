'use client';

import StatsCards from '@/components/dashboard/stats-cards';
import SalesChart from '@/components/dashboard/sales-chart';
import RecentSales from '@/components/dashboard/recent-sales';
import { useData } from '@/context/data-context';
import { useMemo, useState, useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { DateRange } from 'react-day-picker';
import { subDays } from 'date-fns';

export default function DashboardPage() {
  const { sales } = useData();
  const [isClient, setIsClient] = useState(false);

  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);

  useEffect(() => {
    setIsClient(true);
    // Set default view to last 30 days
    setDateRange({
      from: subDays(new Date(), 29),
      to: new Date(),
    });
  }, []);
  
  const filteredSales = useMemo(() => {
    // If no date range is selected, return all sales
    if (!dateRange || !dateRange.from) {
      return sales;
    }

    // Set 'to' date to the end of the day if it exists, otherwise use the end of 'from' date.
    const fromDate = new Date(dateRange.from);
    fromDate.setHours(0, 0, 0, 0);

    const toDate = dateRange.to ? new Date(dateRange.to) : new Date(dateRange.from);
    toDate.setHours(23, 59, 59, 999);
    
    return sales.filter(s => {
      const saleDate = new Date(s.timestamp);
      return saleDate >= fromDate && saleDate <= toDate;
    });
  }, [sales, dateRange]);


  const completedSales = useMemo(() => {
    return filteredSales.filter(s => s.status === 'Completed');
  }, [filteredSales]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Dasbor</h1>
         {isClient ? <DateRangePicker date={dateRange} setDate={setDateRange} /> : <Skeleton className="h-10 w-[300px]" />}
      </div>
      
      <StatsCards sales={completedSales} />

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        {isClient ? (
          <SalesChart sales={completedSales} dateRange={dateRange}/>
        ) : (
          <Card className="lg:col-span-4">
             <CardHeader>
                <CardTitle>Gambaran Penjualan</CardTitle>
                <CardDescription>Pendapatan penjualan Anda.</CardDescription>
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
