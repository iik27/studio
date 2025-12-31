
"use client"

import * as React from "react"
import { TrendingUp } from "lucide-react"
import { Label, Pie, PieChart, Sector } from "recharts"
import { PieSectorDataItem } from "recharts/types/polar/Pie"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { useMemo } from "react"
import { Sale, Product, ProductBundle } from "@/lib/types"
import { formatCurrency } from "@/lib/utils"

const chartConfig = {
  Kopi: { label: "Kopi", color: "hsl(var(--chart-1))" },
  Pastry: { label: "Pastry", color: "hsl(var(--chart-2))" },
  Kue: { label: "Kue", color: "hsl(var(--chart-3))" },
  Sandwich: { label: "Sandwich", color: "hsl(var(--chart-4))" },
  Minuman: { label: "Minuman", color: "hsl(var(--chart-5))" },
  Merchandise: { label: "Merchandise", color: "hsl(var(--chart-1))" },
  Paket: { label: "Paket", color: "hsl(var(--chart-2))" },
  Alcohol: { label: "Alkohol", color: "hsl(var(--chart-3))" },
}

interface CategoryPerformanceProps {
  sales: Sale[]
  allItems: (Product | ProductBundle)[]
}

export default function CategoryPerformance({ sales, allItems }: CategoryPerformanceProps) {
  const { chartData, totalNetRevenue } = useMemo(() => {
    const categoryRevenue: { [key: string]: number } = {}

    sales.forEach(sale => {
        if (sale.status === 'Refunded') return;

        const saleNetRevenue = sale.total - sale.tax;

        sale.items.forEach(orderItem => {
            if (orderItem.isFreebie) return;

            const item = allItems.find(i => i.id === orderItem.item.id);
            if (!item) return;

            const itemGrossPrice = orderItem.item.price * orderItem.quantity;
            const itemNetRevenue = (sale.subtotal > 0) 
                ? (itemGrossPrice / sale.subtotal) * saleNetRevenue
                : 0;

            if (item.type === 'product') {
                const category = item.category;
                if (!categoryRevenue[category]) {
                    categoryRevenue[category] = 0;
                }
                categoryRevenue[category] += itemNetRevenue;
            } else if (item.type === 'bundle' && orderItem.selectedBundleProducts) {
                // Distribute bundle revenue proportionally to the categories of items within it
                const bundleItems = Object.values(orderItem.selectedBundleProducts)
                    .flatMap(cat => Object.values(cat));
                
                const bundleSubtotal = bundleItems.reduce((acc, { product }) => acc + product.price, 0);

                if (bundleSubtotal > 0) {
                    bundleItems.forEach(({ product }) => {
                        const proportion = product.price / bundleSubtotal;
                        const distributedRevenue = itemNetRevenue * proportion;
                        const category = product.category;
                        if (!categoryRevenue[category]) {
                            categoryRevenue[category] = 0;
                        }
                        categoryRevenue[category] += distributedRevenue;
                    });
                }
            }
        });
    });

    const chartData = Object.entries(categoryRevenue).map(([category, revenue]) => ({
      name: category,
      value: revenue,
      fill: chartConfig[category as keyof typeof chartConfig]?.color || "hsl(var(--muted))",
    })).filter(d => d.value > 0); // Filter out categories with no revenue
    
    const totalNetRevenue = chartData.reduce((acc, curr) => acc + curr.value, 0)

    return { chartData, totalNetRevenue }
  }, [sales, allItems])

  const id = "pie-interactive"
  const [activeCategory, setActiveCategory] = React.useState(chartData[0]?.name || null)

  const activeIndex = React.useMemo(
    () => chartData.findIndex((item) => item.name === activeCategory),
    [activeCategory, chartData]
  )
  
  if (chartData.length === 0) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Performa Kategori (Net)</CardTitle>
                <CardDescription>Distribusi pendapatan bersih berdasarkan kategori.</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-center h-48">
                <p className="text-sm text-muted-foreground">Tidak ada data penjualan.</p>
            </CardContent>
        </Card>
    )
  }

  return (
    <Card data-chart={id} className="flex flex-col">
      <CardHeader className="items-start pb-0">
        <CardTitle>Performa Kategori (Net)</CardTitle>
        <CardDescription>Distribusi pendapatan bersih berdasarkan kategori.</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        <ChartContainer
          config={chartConfig}
          className="mx-auto aspect-square max-h-[300px]"
        >
          <PieChart>
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel />}
            />
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              innerRadius={60}
              strokeWidth={5}
              activeIndex={activeIndex}
              activeShape={({ outerRadius = 0, ...props }: PieSectorDataItem) => (
                <g>
                  <Sector {...props} outerRadius={outerRadius + 5} />
                  <Sector
                    {...props}
                    outerRadius={outerRadius + 15}
                    innerRadius={outerRadius + 6}
                  />
                </g>
              )}
              onMouseOver={(_, index) => setActiveCategory(chartData[index].name)}
            >
              <Label
                content={({ viewBox }) => {
                  if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                    return (
                      <text
                        x={viewBox.cx}
                        y={viewBox.cy}
                        textAnchor="middle"
                        dominantBaseline="middle"
                      >
                        <tspan
                          x={viewBox.cx}
                          y={(viewBox.cy || 0) - 10}
                          className="fill-foreground text-2xl font-bold"
                        >
                          {formatCurrency(totalNetRevenue)}
                        </tspan>
                        <tspan
                          x={viewBox.cx}
                          y={(viewBox.cy || 0) + 10}
                          className="fill-muted-foreground text-sm"
                        >
                          Total Bersih
                        </tspan>
                      </text>
                    )
                  }
                }}
              />
            </Pie>
          </PieChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col gap-2 text-sm pt-4">
        <div className="flex items-center gap-2 font-medium leading-none">
          Melihat performa untuk kategori: <span className="font-bold text-primary">{activeCategory}</span>
        </div>
        <div className="leading-none text-muted-foreground">
          Arahkan mouse ke chart untuk melihat detail kategori lain.
        </div>
      </CardFooter>
    </Card>
  )
}
