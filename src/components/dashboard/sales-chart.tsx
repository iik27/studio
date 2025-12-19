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
    const chartData = useMemo(() => {
        const monthlyRevenue: { [key: string]: number } = {};
        const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

        sales.forEach(sale => {
            const date = new Date(sale.timestamp);
            const month = monthNames[date.getMonth()];
            if (!monthlyRevenue[month]) {
                monthlyRevenue[month] = 0;
            }
            monthlyRevenue[month] += sale.total;
        });
        
        // Ensure all 12 months are present, even if revenue is 0
        return monthNames.map(month => ({
            month: month,
            revenue: monthlyRevenue[month] || 0,
        }));

    }, [sales]);

    return (
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Gambaran Penjualan</CardTitle>
            <CardDescription>Pendapatan penjualan Anda selama 12 bulan terakhir.</CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <ChartContainer config={chartConfig} className="h-[300px] w-full">
              <BarChart data={chartData} accessibilityLayer>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  tickMargin={10}
                  axisLine={false}
                  tickFormatter={(value) => value.slice(0, 3)}
                />
                <YAxis
                  tickFormatter={(value) => `${formatCurrency(Number(value) / 1000000)}jt`}
                />
                <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent 
                        indicator="dot" 
                        formatter={(value) => formatCurrency(value as number)}
                    />}
                />
                <Bar dataKey="revenue" fill="var(--color-revenue)" radius={4} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
    )
}
