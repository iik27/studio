'use client';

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
import { getHours, format } from 'date-fns';

const chartConfig = {
    revenue: {
      label: "Pendapatan",
      color: "hsl(var(--chart-1))",
    },
}

export default function PeakHoursReport({ sales }: { sales: Sale[] }) {
    const { chartData, totalRevenue } = useMemo(() => {
        const hourlyRevenue: { [key: number]: number } = {};
        for(let i=0; i<24; i++) {
            hourlyRevenue[i] = 0;
        }

        sales.forEach(sale => {
            const hour = getHours(new Date(sale.timestamp));
            hourlyRevenue[hour] += sale.total;
        });

        const finalChartData = Object.keys(hourlyRevenue).map(hourStr => {
            const hour = parseInt(hourStr, 10);
            return {
                hour: `${String(hour).padStart(2, '0')}:00`,
                revenue: hourlyRevenue[hour] || 0,
            }
        });
        
        const totalRevenue = finalChartData.reduce((acc, curr) => acc + curr.revenue, 0);

        return { chartData: finalChartData, totalRevenue };

    }, [sales]);

    return (
        <Card className="mt-4">
          <CardHeader>
            <CardTitle>Analisis Jam Sibuk</CardTitle>
            <CardDescription>
                Pendapatan per jam dalam rentang waktu yang dipilih. Total pendapatan: <span className="font-bold text-primary">{formatCurrency(totalRevenue)}</span>
            </CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <ChartContainer config={chartConfig} className="h-[400px] w-full">
              <BarChart data={chartData} accessibilityLayer>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="hour"
                  tickLine={false}
                  tickMargin={10}
                  axisLine={false}
                  angle={-45}
                  textAnchor="end"
                  height={50}
                  interval={0}
                />
                <YAxis
                  tickFormatter={(value) => `${formatCurrency(Number(value) / 1000)}k`}
                  width={60}
                />
                <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent 
                        indicator="dot"
                        formatter={(value, name, item) => (
                            <>
                                <p className="font-semibold">Jam: {item.payload.hour}</p>
                                <p>Pendapatan: <span className="font-medium">{formatCurrency(value as number)}</span></p>
                            </>
                        )}
                    />}
                />
                <Bar dataKey="revenue" fill="var(--color-revenue)" radius={4} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
    );
}
