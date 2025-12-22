"use client"

import { useMemo, useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { formatCurrency } from "@/lib/utils";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { Sale } from "@/lib/types";
import { eachDayOfInterval, format, parseISO, subDays } from 'date-fns';
import { DateRange } from "react-day-picker";

const chartConfig = {
    revenue: {
      label: "Pendapatan",
      color: "hsl(var(--primary))",
    },
}

interface SalesChartProps {
    sales: Sale[];
}

export default function SalesChart({ sales }: SalesChartProps) {
    const [dateRange, setDateRange] = useState<DateRange | undefined>();

    useEffect(() => {
        if (sales.length > 0) {
            const lastSaleDate = new Date(sales.reduce((max, s) => s.timestamp > max ? s.timestamp : max, sales[0].timestamp));
            setDateRange({
                from: subDays(lastSaleDate, 29),
                to: lastSaleDate
            });
        } else {
             setDateRange({
                from: subDays(new Date(), 29),
                to: new Date()
            });
        }
    }, [sales]);


    const chartData = useMemo(() => {
        if (!sales.length || !dateRange || !dateRange.from) return [];

        // Filter sales based on the full historical data
        const fromDate = new Date(dateRange.from);
        fromDate.setHours(0, 0, 0, 0);

        const toDate = dateRange.to ? new Date(dateRange.to) : new Date(dateRange.from);
        toDate.setHours(23, 59, 59, 999);
        
        const filteredForChart = sales.filter(s => {
          const saleDate = new Date(s.timestamp);
          return saleDate >= fromDate && saleDate <= toDate;
        });
        
        const interval = eachDayOfInterval({ start: fromDate, end: toDate });
        const dailyRevenue: { [key: string]: number } = {};

        interval.forEach(day => {
            const formattedDay = format(day, 'yyyy-MM-dd');
            dailyRevenue[formattedDay] = 0;
        });

        filteredForChart.forEach(sale => {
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

    return (
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Gambaran Penjualan</CardTitle>
            <CardDescription>Pendapatan penjualan Anda selama 30 hari terakhir.</CardDescription>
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
                                    <p>{format(parseISO(date), 'PP')}</p>
                                    <p>{formatCurrency(value as number)}</p>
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
