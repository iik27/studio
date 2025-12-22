"use client"

import { useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { formatCurrency } from "@/lib/utils";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { Sale } from "@/lib/types";
import { eachDayOfInterval, format, parseISO, subDays, startOfDay } from 'date-fns';

const chartConfig = {
    revenue: {
      label: "Pendapatan",
      color: "hsl(var(--primary))",
    },
}

interface SalesChartProps {
    sales: Sale[];
    range: 'today' | '7d' | '30d' | 'all';
}

export default function SalesChart({ sales, range }: SalesChartProps) {
    const { chartData, totalRevenue } = useMemo(() => {
        const now = new Date();
        let fromDate: Date;

        switch (range) {
            case 'today':
                fromDate = startOfDay(now);
                break;
            case '7d':
                fromDate = startOfDay(subDays(now, 6));
                break;
            case '30d':
                fromDate = startOfDay(subDays(now, 29));
                break;
            case 'all':
                // For 'all', we might need a different strategy, e.g., group by month
                // For simplicity, let's default to last 365 days if 'all' is chosen
                fromDate = startOfDay(subDays(now, 364));
                break;
            default:
                fromDate = startOfDay(subDays(now, 29));
        }

        const toDate = new Date();
        
        const interval = eachDayOfInterval({ start: fromDate, end: toDate });
        const dailyRevenue: { [key: string]: number } = {};

        interval.forEach(day => {
            const formattedDay = format(day, 'yyyy-MM-dd');
            dailyRevenue[formattedDay] = 0;
        });

        sales.forEach(sale => {
            const saleDay = format(new Date(sale.timestamp), 'yyyy-MM-dd');
            if (saleDay in dailyRevenue) {
                dailyRevenue[saleDay] += sale.total;
            }
        });

        const finalChartData = Object.keys(dailyRevenue).map(date => ({
            date: date,
            revenue: dailyRevenue[date] || 0,
        }));
        
        const totalRevenue = finalChartData.reduce((acc, curr) => acc + curr.revenue, 0);

        return { chartData: finalChartData, totalRevenue };

    }, [sales, range]);
    
    const tickFormatter = (date: string) => {
        const d = parseISO(date);
        if (range === 'today') return format(d, 'HH:00'); // This would require hourly data grouping
        if (range === '7d') return format(d, 'EEE');
        return format(d, 'dd/MM');
    };
    
    const getChartDescription = () => {
        switch (range) {
            case 'today': return `Total pendapatan hari ini: `;
            case '7d': return `Total pendapatan untuk 7 hari terakhir: `;
            case '30d': return `Total pendapatan untuk 30 hari terakhir: `;
            case 'all': return `Total pendapatan sepanjang waktu (ditampilkan 1 tahun terakhir): `;
            default: return `Total pendapatan: `;
        }
    }


    return (
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Gambaran Penjualan</CardTitle>
            <CardDescription>
                {getChartDescription()} 
                <span className="font-bold text-primary">{formatCurrency(totalRevenue)}</span>
            </CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <ChartContainer config={chartConfig} className="h-[300px] w-full">
              <BarChart data={chartData} accessibilityLayer>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  tickMargin={10}
                  axisLine={false}
                  tickFormatter={tickFormatter}
                />
                <YAxis
                  tickFormatter={(value) => `${formatCurrency(Number(value) / 1000000)}jt`}
                  width={60}
                />
                <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent 
                        indicator="dot" 
                        formatter={(value, name, item) => {
                            const { date } = item.payload;
                            return (
                                <>
                                    <p className="font-semibold">{format(parseISO(date), 'PP')}</p>
                                    <p>Pendapatan: <span className="font-medium">{formatCurrency(value as number)}</span></p>
                                </>
                            )
                        }}
                    />}
                />
                <Bar dataKey="revenue" fill="var(--color-primary)" radius={4} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
    )
}
