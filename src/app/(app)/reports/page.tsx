
'use client';

import { useMemo, useState } from 'react';
import { useData } from '@/context/data-context';
import { Product, ProductBundle } from '@/lib/types';
import { DataTable } from '@/components/products/data-table';
import { columns as productPerformanceColumns, ProductPerformance } from '@/components/reports/product-performance-columns';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { subDays, startOfDay, endOfDay, isWithinInterval } from 'date-fns';
import { FileDown, LineChart, Clock, Calendar } from 'lucide-react';
import { exportToExcel } from '@/lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import SalesSummaryReport from '@/components/reports/sales-summary-report';
import PeakHoursReport from '@/components/reports/peak-hours-report';


type DateRangeOption = 'today' | '7d' | '30d';

const dateRangeOptions: { value: DateRangeOption, label: string }[] = [
    { value: 'today', label: 'Hari Ini' },
    { value: '7d', label: '7 Hari' },
    { value: '30d', label: '30 Hari' },
];

export default function ReportsPage() {
  const { sales, products, bundles } = useData();
  const [dateRange, setDateRange] = useState<DateRangeOption>('30d');
  
  const filteredSales = useMemo(() => {
    const now = new Date();
    let startDate: Date;

    switch (dateRange) {
        case 'today':
            startDate = startOfDay(now);
            break;
        case '7d':
            startDate = startOfDay(subDays(now, 6));
            break;
        case '30d':
            startDate = startOfDay(subDays(now, 29));
            break;
        default:
            startDate = startOfDay(subDays(now, 29));
    }
    
    const interval = { start: startDate, end: endOfDay(now) };

    return sales.filter(sale => 
        sale.status !== 'Refunded' && isWithinInterval(new Date(sale.timestamp), interval)
    );
  }, [sales, dateRange]);

  const productPerformanceData: ProductPerformance[] = useMemo(() => {
    const performanceMap: { [id: string]: ProductPerformance } = {};
    const allItems: (Product | ProductBundle)[] = [...products, ...bundles];

    allItems.forEach(item => {
      performanceMap[item.id] = {
        id: item.id,
        name: item.name,
        image: item.image,
        category: item.type === 'bundle' ? 'Paket' : (item as Product).category,
        quantitySold: 0,
        grossRevenue: 0,
        taxAmount: 0,
        netRevenue: 0,
        transactionCount: 0,
      };
    });

    filteredSales.forEach(sale => {
      const uniqueProductsInSale = new Set<string>();

      sale.items.forEach(orderItem => {
        if (orderItem.isFreebie) return;

        const itemDetails = performanceMap[orderItem.item.id];
        if (!itemDetails) return;
        
        // Count the main item (product or bundle)
        const grossRevenue = orderItem.finalPrice * orderItem.quantity;
        const proportion = sale.subtotal > 0 ? (orderItem.item.price * orderItem.quantity) / sale.subtotal : 0;
        const tax = sale.tax * proportion;
        const netRevenue = grossRevenue - tax;

        itemDetails.quantitySold += orderItem.quantity;
        itemDetails.grossRevenue += grossRevenue;
        itemDetails.taxAmount += tax;
        itemDetails.netRevenue += netRevenue;
        uniqueProductsInSale.add(orderItem.item.id);

        // If it's a bundle, also count the individual products inside for quantity sold
        if (orderItem.item.type === 'bundle' && orderItem.selectedBundleProducts) {
          Object.values(orderItem.selectedBundleProducts).forEach(category => {
            Object.values(category).forEach(({ product: bundledProduct, quantity }) => {
              const bundledProductDetails = performanceMap[bundledProduct.id];
              if (bundledProductDetails) {
                // Add to quantity sold, but not to revenue (as revenue is part of the bundle price)
                bundledProductDetails.quantitySold += quantity * orderItem.quantity;
                uniqueProductsInSale.add(bundledProduct.id);
              }
            });
          });
        }
      });
      
      uniqueProductsInSale.forEach(productId => {
        if (performanceMap[productId]) {
            performanceMap[productId].transactionCount += 1;
        }
      });
    });
    
    return Object.values(performanceMap).filter(p => p.quantitySold > 0 || p.grossRevenue > 0);
  }, [filteredSales, products, bundles]);

  const handleExport = () => {
    const dataToExport = productPerformanceData.map(p => ({
        'ID Produk': p.id,
        'Nama Produk': p.name,
        'Kategori': p.category,
        'Jumlah Terjual': p.quantitySold,
        'Jumlah Transaksi': p.transactionCount,
        'Pendapatan Kotor': p.grossRevenue,
        'Pajak': p.taxAmount,
        'Pendapatan Bersih': p.netRevenue,
    }));
    exportToExcel(dataToExport, `Laporan_Performa_Item_${dateRange}`, 'Performa Item');
  };


  return (
    <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Laporan Penjualan</h1>
                 <p className="text-muted-foreground">
                    Data penjualan mendalam untuk diunduh dan dianalisis.
                </p>
            </div>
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
                <Button variant="outline" onClick={handleExport} size="sm" disabled={productPerformanceData.length === 0}>
                    <FileDown className="mr-2 h-4 w-4" />
                    Ekspor
                </Button>
            </div>
        </div>
        
        <Tabs defaultValue="item-performance">
            <TabsList>
                <TabsTrigger value="item-performance">
                    <LineChart className="mr-2 h-4 w-4" />
                    Performa Item
                </TabsTrigger>
                <TabsTrigger value="sales-summary">
                    <Calendar className="mr-2 h-4 w-4" />
                    Ringkasan Penjualan
                </TabsTrigger>
                <TabsTrigger value="peak-hours">
                    <Clock className="mr-2 h-4 w-4" />
                    Jam Sibuk
                </TabsTrigger>
            </TabsList>
            <TabsContent value="item-performance">
                <Card className='mt-4'>
                    <CardHeader>
                        <CardTitle>Rincian Performa Item</CardTitle>
                        <CardDescription>
                            Analisis performa setiap produk dan paket. Kuantitas terjual untuk produk individu juga mencakup penjualannya dari dalam paket.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <DataTable
                            columns={productPerformanceColumns}
                            data={productPerformanceData}
                            filterColumnId="name"
                            filterPlaceholder="Cari produk atau paket..."
                        />
                    </CardContent>
                </Card>
            </TabsContent>
            <TabsContent value="sales-summary">
                 <SalesSummaryReport sales={filteredSales} />
            </TabsContent>
            <TabsContent value="peak-hours">
                <PeakHoursReport sales={filteredSales} />
            </TabsContent>
        </Tabs>
    </div>
  );
}
