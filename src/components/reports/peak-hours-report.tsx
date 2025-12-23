'use client';

import { useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { formatCurrency } from "@/lib/utils";
import { Bar, BarChart, CartesianGrid, Cell, XAxis, YAxis } from "recharts"
import { Sale, Product, ProductBundle } from "@/lib/types";
import { getHours } from 'date-fns';
import { DataTable } from "../products/data-table";
import { columns as productPerformanceColumns, ProductPerformance } from './product-performance-columns';

const chartConfig = {
    revenue: {
      label: "Pendapatan",
      color: "hsl(var(--chart-1))",
    },
}

interface ProductDetails extends ProductPerformance {
    name: string;
    quantitySold: number;
    revenue: number;
}

export default function PeakHoursReport({ sales }: { sales: Sale[] }) {
    const [selectedHour, setSelectedHour] = useState<string | null>(null);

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

    const handleBarClick = (data: any) => {
        if (data && data.hour) {
            setSelectedHour(data.hour === selectedHour ? null : data.hour);
        }
    };

    const selectedHourDetails = useMemo(() => {
        if (!selectedHour) return null;

        const hourInt = parseInt(selectedHour.split(':')[0], 10);
        const salesInHour = sales.filter(sale => getHours(new Date(sale.timestamp)) === hourInt);

        const productDetails: { [key: string]: ProductDetails } = {};

        salesInHour.forEach(sale => {
            sale.items.forEach(orderItem => {
                if(orderItem.isFreebie) return;

                const { item, quantity, finalPrice } = orderItem;
                const id = item.id;

                if (!productDetails[id]) {
                    productDetails[id] = { 
                        id, 
                        name: item.name, 
                        image: item.image,
                        category: item.type === 'bundle' ? 'Paket' : (item as Product).category,
                        quantitySold: 0, 
                        revenue: 0,
                        transactionCount: 0 // Not accurately tracked here, but needed for type
                    };
                }
                productDetails[id].quantitySold += quantity;
                productDetails[id].revenue += finalPrice * quantity;
            });
        });

        return Object.values(productDetails).sort((a,b) => b.revenue - a.revenue);
    }, [selectedHour, sales]);

    return (
        <div className="space-y-6 mt-4">
            <Card>
            <CardHeader>
                <CardTitle>Analisis Jam Sibuk</CardTitle>
                <CardDescription>
                    Pendapatan per jam dalam rentang waktu yang dipilih. Klik bar untuk melihat detail. Total pendapatan: <span className="font-bold text-primary">{formatCurrency(totalRevenue)}</span>
                </CardDescription>
            </CardHeader>
            <CardContent className="pl-2">
                <ChartContainer config={chartConfig} className="h-[400px] w-full">
                <BarChart data={chartData} accessibilityLayer onClick={(e) => handleBarClick(e.activePayload?.[0]?.payload)}>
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
                        cursor={{ fill: 'hsl(var(--accent))' }}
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
                    <Bar dataKey="revenue" radius={4}>
                         {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} cursor="pointer" fill={selectedHour === entry.hour ? 'hsl(var(--primary))' : 'hsl(var(--chart-1))'} />
                        ))}
                    </Bar>
                </BarChart>
                </ChartContainer>
            </CardContent>
            </Card>

            {selectedHour && selectedHourDetails && (
                 <Card>
                    <CardHeader>
                        <CardTitle>Rincian Penjualan untuk Jam {selectedHour}</CardTitle>
                        <CardDescription>
                            Produk yang terjual selama jam yang dipilih.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                         <DataTable
                            columns={productPerformanceColumns.filter(c => c.accessorKey !== 'transactionCount' && c.accessorKey !== 'category')}
                            data={selectedHourDetails}
                            filterColumnId="name"
                            filterPlaceholder="Cari produk..."
                        />
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
