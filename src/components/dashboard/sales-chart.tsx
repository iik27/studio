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
import { eachDayOfInterval, format, parseISO } from 'date-fns';
import { DateRange } from "react-day-picker";

const chartConfig = {
    revenue: {
      label: "Pendapatan",
      color: "hsl(var(--primary))",
    },
}

interface SalesChartProps {
    sales: Sale[];
    dateRange: DateRange | undefined;
}

export default function SalesChart({ sales, dateRange }: SalesChartProps) {
    const chartData = useMemo(() => {
        if (!sales.length || !dateRange || !dateRange.from) {
             const emptyData = dateRange?.from && dateRange?.to ? eachDayOfInterval({ start: dateRange.from, end: dateRange.to }) : [];
             return emptyData.map(day => ({ date: format(day, 'yyyy-MM-dd'), revenue: 0 }));
        }

        const fromDate = new Date(dateRange.from);
        fromDate.setHours(0, 0, 0, 0);

        const toDate = dateRange.to ? new Date(dateRange.to) : new Date(dateRange.from);
        toDate.setHours(23, 59, 59, 999);
        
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

        return Object.keys(dailyRevenue).map(date => ({
            date: date,
            revenue: dailyRevenue[date] || 0,
        }));

    }, [sales, dateRange]);
    
    const tickFormatter = (date: string) => {
        const d = parseISO(date);
        return format(d, chartData.length > 10 ? 'dd/MM' : 'EEE');
    };
    
    const totalRevenue = useMemo(() => chartData.reduce((acc, curr) => acc + curr.revenue, 0), [chartData]);


    return (
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Gambaran Penjualan</CardTitle>
            <CardDescription>
                Total pendapatan untuk periode yang dipilih: <span className="font-bold text-primary">{formatCurrency(totalRevenue)}</span>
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
