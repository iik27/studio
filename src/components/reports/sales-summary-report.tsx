
'use client';

import { useMemo, useState } from 'react';
import { Sale } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DataTable } from '@/components/products/data-table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { columns as salesSummaryColumns, SalesSummaryData } from './sales-summary-columns';
import { startOfDay, startOfWeek, startOfMonth, format, getWeek, getMonth, getYear } from 'date-fns';
import { id as localeID } from 'date-fns/locale';

type GroupingOption = 'daily' | 'weekly' | 'monthly';

const groupSales = (sales: Sale[], groupBy: GroupingOption): SalesSummaryData[] => {
    const summaryMap: { [key: string]: { totalRevenue: number, totalTax: number, netRevenue: number, transactionCount: number } } = {};

    sales.forEach(sale => {
        const date = new Date(sale.timestamp);
        let key: string;

        if (groupBy === 'daily') {
            key = format(startOfDay(date), 'yyyy-MM-dd');
        } else if (groupBy === 'weekly') {
            const year = getYear(date);
            const week = getWeek(date, { locale: localeID });
            key = `${year}-W${String(week).padStart(2, '0')}`;
        } else { // monthly
            const year = getYear(date);
            const month = getMonth(date) + 1;
            key = `${year}-${String(month).padStart(2, '0')}`;
        }
        
        if (!summaryMap[key]) {
            summaryMap[key] = { totalRevenue: 0, totalTax: 0, netRevenue: 0, transactionCount: 0 };
        }
        summaryMap[key].totalRevenue += sale.total;
        summaryMap[key].totalTax += sale.tax;
        summaryMap[key].netRevenue += (sale.total - sale.tax);
        summaryMap[key].transactionCount += 1;
    });

    return Object.entries(summaryMap).map(([period, data]) => ({
        period,
        totalRevenue: data.totalRevenue,
        totalTax: data.totalTax,
        netRevenue: data.netRevenue,
        transactionCount: data.transactionCount,
        averageTransaction: data.netRevenue / data.transactionCount,
    }));
};


export default function SalesSummaryReport({ sales }: { sales: Sale[] }) {
    const [grouping, setGrouping] = useState<GroupingOption>('daily');

    const summaryData = useMemo(() => {
        return groupSales(sales, grouping);
    }, [sales, grouping]);

    return (
        <Card className='mt-4'>
            <CardHeader>
                <CardTitle>Ringkasan Penjualan</CardTitle>
                <CardDescription>
                    Lihat ringkasan pendapatan dan transaksi berdasarkan periode waktu.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Tabs value={grouping} onValueChange={(value) => setGrouping(value as GroupingOption)}>
                    <TabsList className="grid w-full grid-cols-3 max-w-md mb-4">
                        <TabsTrigger value="daily">Harian</TabsTrigger>
                        <TabsTrigger value="weekly">Mingguan</TabsTrigger>
                        <TabsTrigger value="monthly">Bulanan</TabsTrigger>
                    </TabsList>
                    <TabsContent value="daily">
                        <DataTable
                            columns={salesSummaryColumns}
                            data={summaryData}
                        />
                    </TabsContent>
                    <TabsContent value="weekly">
                        <DataTable
                            columns={salesSummaryColumns}
                            data={summaryData}
                        />
                    </TabsContent>
                    <TabsContent value="monthly">
                        <DataTable
                            columns={salesSummaryColumns}
                            data={summaryData}
                        />
                    </TabsContent>
                </Tabs>
            </CardContent>
        </Card>
    )
}
