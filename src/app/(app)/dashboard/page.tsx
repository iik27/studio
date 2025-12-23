
'use client';

import { useMemo, useState } from 'react';
import { subDays, startOfDay, endOfDay, isWithinInterval } from 'date-fns';

import StatsCards from '@/components/dashboard/stats-cards';
import SalesChart from '@/components/dashboard/sales-chart';
import RecentSales from '@/components/dashboard/recent-sales';
import { useData } from '@/context/data-context';
import { Button } from '@/components/ui/button';
import TopProducts from '@/components/dashboard/top-products';
import CategoryPerformance from '@/components/dashboard/category-performance';
import PaymentMethods from '@/components/dashboard/payment-methods';

type DateRangeOption = 'today' | '7d' | '30d' | 'all';

const dateRangeOptions: { value: DateRangeOption, label: string }[] = [
    { value: 'today', label: 'Hari Ini' },
    { value: '7d', label: '7 Hari' },
    { value: '30d', label: '30 Hari' },
    { value: 'all', label: 'Semua' },
];

export default function DashboardPage() {
  const { sales, products, bundles } = useData();
  const [dateRange, setDateRange] = useState<DateRangeOption>('30d');

  const { currentSales, previousSales } = useMemo(() => {
    const now = new Date();
    let startDate: Date;
    let daysToSubtract = 0;

    switch (dateRange) {
        case 'today':
            startDate = startOfDay(now);
            daysToSubtract = 1;
            break;
        case '7d':
            startDate = startOfDay(subDays(now, 6));
            daysToSubtract = 7;
            break;
        case '30d':
            startDate = startOfDay(subDays(now, 29));
            daysToSubtract = 30;
            break;
        case 'all':
            return { currentSales: sales, previousSales: [] }; // No comparison for 'all'
        default:
            startDate = startOfDay(subDays(now, 29));
            daysToSubtract = 30;
    }
    
    const currentInterval = { start: startDate, end: endOfDay(now) };
    const currentPeriodSales = sales.filter(sale => isWithinInterval(new Date(sale.timestamp), currentInterval));

    const previousStartDate = subDays(startDate, daysToSubtract);
    const previousEndDate = subDays(endOfDay(now), daysToSubtract);
    const previousInterval = { start: previousStartDate, end: previousEndDate };
    const previousPeriodSales = sales.filter(sale => isWithinInterval(new Date(sale.timestamp), previousInterval));

    return { currentSales: currentPeriodSales, previousSales: previousPeriodSales };
  }, [sales, dateRange]);

  const allItems = useMemo(() => [...products, ...bundles], [products, bundles]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Dasbor</h1>
        <div className="flex items-center gap-2">
            {dateRangeOptions.map(option => (
                <Button 
                    key={option.value}
                    variant={dateRange === option.value ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setDateRange(option.value)}
                >
                    {option.label}
                </Button>
            ))}
        </div>
      </div>
      
      <StatsCards currentSales={currentSales} previousSales={previousSales} />

      <div className="grid gap-6 grid-cols-1 lg:grid-cols-3">
        <div className="lg:col-span-2">
            <SalesChart sales={currentSales} range={dateRange} />
        </div>
        <div className="lg:col-span-1 space-y-6">
            <RecentSales sales={currentSales} />
        </div>
      </div>
      <div className="grid gap-6 grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
        <div className="lg:col-span-1 xl:col-span-2">
            <TopProducts sales={currentSales} allItems={allItems} />
        </div>
        <div className="lg:col-span-1 space-y-6">
            <CategoryPerformance sales={currentSales} allItems={allItems} />
            <PaymentMethods sales={currentSales} />
        </div>
      </div>
    </div>
  );
}
