"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { formatCurrency } from "@/lib/utils";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"

const chartData = [
    { month: "January", revenue: 1860000 },
    { month: "February", revenue: 3050000 },
    { month: "March", revenue: 2370000 },
    { month: "April", revenue: 730000 },
    { month: "May", revenue: 2090000 },
    { month: "June", revenue: 2140000 },
    { month: "July", revenue: 2500000 },
    { month: "August", revenue: 3800000 },
    { month: "September", revenue: 2500000 },
    { month: "October", revenue: 3100000 },
    { month: "November", revenue: 2800000 },
    { month: "December", revenue: 4200000 },
]

const chartConfig = {
    revenue: {
      label: "Pendapatan",
      color: "hsl(var(--primary))",
    },
}

export default function SalesChart() {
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
