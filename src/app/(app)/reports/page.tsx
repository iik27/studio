
'use client';

import { useMemo, useState } from 'react';
import { useData } from '@/context/data-context';
import { Product, ProductBundle, Sale } from '@/lib/types';
import { DataTable } from '@/components/products/data-table';
import { columns as productPerformanceColumns, ProductPerformance } from '@/components/reports/product-performance-columns';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { subDays, startOfDay, endOfDay, isWithinInterval, getWeek, getYear, getMonth } from 'date-fns';
import { FileDown, LineChart, Clock, Calendar, Package as PackageIcon, Ticket, Briefcase, ListOrdered } from 'lucide-react';
import { exportToExcel } from '@/lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import SalesSummaryReport from '@/components/reports/sales-summary-report';
import PeakHoursReport from '@/components/reports/peak-hours-report';
import BundlePerformanceReport, { BundlePerformanceData } from '@/components/reports/bundle-performance-report';
import PromotionsReport, { DiscountSummary, FreebieSummary } from '@/components/reports/promotions-report';
import ShiftReport from '@/components/reports/shift-report';
import { ShiftReportData } from '@/components/reports/shift-report-columns';
import { id as localeID } from 'date-fns/locale';
import { format as formatDate } from 'date-fns';
import { SalesSummaryData } from '@/components/reports/sales-summary-columns';
import ItemQuantityReport from '@/components/reports/item-quantity-report';


type DateRangeOption = 'today' | '7d' | '30d';
type ActiveTab = 'item-performance' | 'bundle-performance' | 'item-quantity' | 'promotions' | 'sales-summary' | 'peak-hours' | 'shift-report';

const dateRangeOptions: { value: DateRangeOption, label: string }[] = [
    { value: 'today', label: 'Hari Ini' },
    { value: '7d', label: '7 Hari' },
    { value: '30d', label: '30 Hari' },
];

export default function ReportsPage() {
  const { sales, products, bundles, vouchers } = useData();
  const [dateRange, setDateRange] = useState<DateRangeOption>('30d');
  const [activeTab, setActiveTab] = useState<ActiveTab>('item-performance');
  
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

        const grossRevenue = orderItem.finalPrice * orderItem.quantity;
        const proportionOfSale = sale.subtotal > 0 ? (orderItem.item.price * orderItem.quantity) / (sale.subtotal) : 0;
        const tax = sale.tax * proportionOfSale;
        const netRevenue = grossRevenue - tax;

        itemDetails.quantitySold += orderItem.quantity;
        itemDetails.grossRevenue += grossRevenue;
        itemDetails.taxAmount += tax;
        itemDetails.netRevenue += netRevenue;
        uniqueProductsInSale.add(orderItem.item.id);
      });
      
      uniqueProductsInSale.forEach(productId => {
        if (performanceMap[productId]) {
            performanceMap[productId].transactionCount += 1;
        }
      });
    });
    
    return Object.values(performanceMap).filter(p => p.quantitySold > 0);
  }, [filteredSales, products, bundles]);
  
  const handleExport = () => {
    switch (activeTab) {
      case 'item-performance':
        const itemData = productPerformanceData.map(p => ({
            'ID Produk': p.id,
            'Nama Produk': p.name,
            'Kategori': p.category,
            'Jumlah Terjual': p.quantitySold,
            'Jumlah Transaksi': p.transactionCount,
            'Pendapatan Kotor': p.grossRevenue,
            'Pajak': p.taxAmount,
            'Pendapatan Bersih': p.netRevenue,
        }));
        exportToExcel({ 'Performa Item': itemData }, `Laporan_Performa_Item_${dateRange}`);
        break;
      
      case 'bundle-performance':
        const bundleData: any[] = [];
        const performanceMap: { [bundleId: string]: BundlePerformanceData } = {};
        bundles.forEach(bundle => { performanceMap[bundle.id] = { bundleDetails: bundle, totalSold: 0, items: {} }; });
        
        filteredSales.forEach(sale => {
            sale.items.forEach(orderItem => {
                if (orderItem.item.type === 'bundle') {
                    const bundleId = orderItem.item.id;
                    if (!performanceMap[bundleId]) return;
                    performanceMap[bundleId].totalSold += orderItem.quantity;
                    if (orderItem.selectedBundleProducts) {
                        Object.values(orderItem.selectedBundleProducts).forEach(category => {
                            Object.values(category).forEach(({ product, quantity }) => {
                                const productId = product.id;
                                if (!performanceMap[bundleId].items[productId]) {
                                    performanceMap[bundleId].items[productId] = { productDetails: product, quantitySold: 0 };
                                }
                                performanceMap[bundleId].items[productId].quantitySold += quantity * orderItem.quantity;
                            });
                        });
                    }
                }
            });
        });

        Object.values(performanceMap).filter(d => d.totalSold > 0).forEach(({ bundleDetails, totalSold, items }) => {
            bundleData.push({ 'Nama Paket': bundleDetails.name, 'Total Terjual': totalSold, 'Item Detail': '', 'Jumlah Item': '' });
            Object.values(items).sort((a,b) => b.quantitySold - a.quantitySold).forEach(({ productDetails, quantitySold }) => {
                bundleData.push({ 'Nama Paket': '', 'Total Terjual': '', 'Item Detail': productDetails.name, 'Jumlah Item': quantitySold });
            });
            bundleData.push({}); // empty row for spacing
        });
        exportToExcel({ 'Performa Paket': bundleData }, `Laporan_Performa_Paket_${dateRange}`);
        break;

      case 'item-quantity':
        const quantityMap: { [id: string]: { product: Product, quantity: number } } = {};
        products.forEach(p => { quantityMap[p.id] = { product: p, quantity: 0 }; });

        filteredSales.forEach(sale => {
            sale.items.forEach(orderItem => {
                if (orderItem.item.type === 'product') {
                    quantityMap[orderItem.item.id].quantity += orderItem.quantity;
                } else if (orderItem.item.type === 'bundle' && orderItem.selectedBundleProducts) {
                    Object.values(orderItem.selectedBundleProducts).forEach(category => {
                        Object.values(category).forEach(({ product, quantity }) => {
                            if (quantityMap[product.id]) {
                                quantityMap[product.id].quantity += quantity * orderItem.quantity;
                            }
                        });
                    });
                }
            });
        });

        const quantityData = Object.values(quantityMap)
            .filter(item => item.quantity > 0)
            .map(item => ({
                'Nama Produk': item.product.name,
                'Kategori': item.product.category,
                'Total Kuantitas Terjual': item.quantity,
            }));
        exportToExcel({ 'Kuantitas Item Terjual': quantityData }, `Laporan_Kuantitas_Item_${dateRange}`);
        break;


      case 'promotions':
        const discounts: DiscountSummary = {};
        const freebies: FreebieSummary = {};
        filteredSales.forEach(sale => {
            if (sale.discount > 0 && sale.appliedVoucherCode) {
                const code = sale.appliedVoucherCode;
                if (!discounts[code]) { discounts[code] = { count: 0, totalDiscount: 0 }; }
                discounts[code].count++;
                discounts[code].totalDiscount += sale.discount;
            }
            sale.items.forEach(orderItem => {
                if (orderItem.isFreebie) {
                    const productId = orderItem.item.id;
                    const productDetail = products.find(p => p.id === productId);
                    if(productDetail) {
                        if (!freebies[productId]) { freebies[productId] = { productDetails: productDetail, quantity: 0 }; }
                        freebies[productId].quantity += orderItem.quantity;
                    }
                }
            });
        });
        const discountExport = Object.entries(discounts).map(([code, data]) => ({ 'Kode Voucher': code, 'Frekuensi': data.count, 'Total Diskon': data.totalDiscount }));
        const freebieExport = Object.values(freebies).map(item => ({ 'Produk Gratis': item.productDetails.name, 'Jumlah': item.quantity }));
        exportToExcel({ 'Ringkasan Diskon': discountExport, 'Rincian Item Gratis': freebieExport }, `Laporan_Promosi_${dateRange}`);
        break;

      case 'sales-summary':
        const groupSales = (sales: Sale[], groupBy: 'daily' | 'weekly' | 'monthly'): SalesSummaryData[] => {
            const summaryMap: { [key: string]: { totalRevenue: number, totalTax: number, netRevenue: number, transactionCount: number } } = {};
            sales.forEach(sale => {
                const date = new Date(sale.timestamp);
                let key: string;
                if (groupBy === 'daily') { key = formatDate(startOfDay(date), 'yyyy-MM-dd');
                } else if (groupBy === 'weekly') { const year = getYear(date); const week = getWeek(date, { locale: localeID }); key = `${year}-W${String(week).padStart(2, '0')}`;
                } else { const year = getYear(date); const month = getMonth(date) + 1; key = `${year}-${String(month).padStart(2, '0')}`; }
                if (!summaryMap[key]) { summaryMap[key] = { totalRevenue: 0, totalTax: 0, netRevenue: 0, transactionCount: 0 }; }
                summaryMap[key].totalRevenue += sale.total;
                summaryMap[key].totalTax += sale.tax;
                summaryMap[key].netRevenue += (sale.total - sale.tax);
                summaryMap[key].transactionCount += 1;
            });
            return Object.entries(summaryMap).map(([period, data]) => ({ period, ...data, averageTransaction: data.netRevenue / data.transactionCount }));
        };
        const daily = groupSales(filteredSales, 'daily').map(d => ({'Periode': d.period, 'Pendapatan Bersih': d.netRevenue, 'Pajak': d.totalTax, 'Pendapatan Kotor': d.totalRevenue, 'Jml. Transaksi': d.transactionCount, 'Rata-Rata Transaksi': d.averageTransaction}));
        const weekly = groupSales(filteredSales, 'weekly').map(d => ({'Periode': d.period, 'Pendapatan Bersih': d.netRevenue, 'Pajak': d.totalTax, 'Pendapatan Kotor': d.totalRevenue, 'Jml. Transaksi': d.transactionCount, 'Rata-Rata Transaksi': d.averageTransaction}));
        const monthly = groupSales(filteredSales, 'monthly').map(d => ({'Periode': d.period, 'Pendapatan Bersih': d.netRevenue, 'Pajak': d.totalTax, 'Pendapatan Kotor': d.totalRevenue, 'Jml. Transaksi': d.transactionCount, 'Rata-Rata Transaksi': d.averageTransaction}));
        exportToExcel({ 'Harian': daily, 'Mingguan': weekly, 'Bulanan': monthly }, `Laporan_Ringkasan_Penjualan_${dateRange}`);
        break;

      case 'shift-report':
        const shiftMap: { [key: string]: { cashierName: string; startTime: Date; endTime: Date; netRevenue: number; totalDiscount: number; transactionCount: number; sales: Sale[]; } } = {};
        filteredSales.forEach(sale => {
            const { shiftId, cashierName, timestamp, total, tax, discount } = sale;
            const key = shiftId;
            const saleTime = new Date(timestamp);
            if (!shiftMap[key]) { shiftMap[key] = { cashierName: cashierName, startTime: saleTime, endTime: saleTime, netRevenue: 0, totalDiscount: 0, transactionCount: 0, sales: [] }; }
            const netRevenue = total - tax;
            shiftMap[key].netRevenue += netRevenue;
            shiftMap[key].totalDiscount += discount;
            shiftMap[key].transactionCount += 1;
            shiftMap[key].sales.push(sale);
            if (saleTime < shiftMap[key].startTime) { shiftMap[key].startTime = saleTime; }
            if (saleTime > shiftMap[key].endTime) { shiftMap[key].endTime = saleTime; }
        });
        const shiftDataExport = Object.values(shiftMap).map(d => ({'Kasir': d.cashierName, 'Waktu Mulai': d.startTime, 'Waktu Selesai': d.endTime, 'Pendapatan Bersih': d.netRevenue, 'Total Diskon': d.totalDiscount, 'Jml. Transaksi': d.transactionCount}));
        exportToExcel({ 'Laporan Shift': shiftDataExport }, `Laporan_Shift_${dateRange}`);
        break;
      
      default:
        break;
    }
  };

  const isExportDisabled = activeTab === 'peak-hours';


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
                <Button variant="outline" onClick={handleExport} size="sm" disabled={isExportDisabled}>
                    <FileDown className="mr-2 h-4 w-4" />
                    Ekspor
                </Button>
            </div>
        </div>
        
        <Tabs defaultValue={activeTab} onValueChange={(value) => setActiveTab(value as ActiveTab)}>
            <TabsList className="h-auto flex-wrap justify-start">
                <TabsTrigger value="item-performance">
                    <LineChart className="mr-2 h-4 w-4" />
                    Performa Item
                </TabsTrigger>
                 <TabsTrigger value="item-quantity">
                    <ListOrdered className="mr-2 h-4 w-4" />
                    Kuantitas Item
                </TabsTrigger>
                <TabsTrigger value="bundle-performance">
                    <PackageIcon className="mr-2 h-4 w-4" />
                    Performa Paket
                </TabsTrigger>
                <TabsTrigger value="promotions">
                    <Ticket className="mr-2 h-4 w-4" />
                    Laporan Promosi
                </TabsTrigger>
                <TabsTrigger value="sales-summary">
                    <Calendar className="mr-2 h-4 w-4" />
                    Ringkasan Penjualan
                </TabsTrigger>
                <TabsTrigger value="peak-hours">
                    <Clock className="mr-2 h-4 w-4" />
                    Jam Sibuk
                </TabsTrigger>
                 <TabsTrigger value="shift-report">
                    <Briefcase className="mr-2 h-4 w-4" />
                    Laporan Shift
                </TabsTrigger>
            </TabsList>
            <TabsContent value="item-performance">
                <Card className='mt-4'>
                    <CardHeader>
                        <CardTitle>Rincian Performa Item</CardTitle>
                        <CardDescription>
                            Analisis performa setiap produk dan paket yang dijual sebagai satu unit.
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
            <TabsContent value="item-quantity">
                <ItemQuantityReport sales={filteredSales} products={products} />
            </TabsContent>
            <TabsContent value="bundle-performance">
                <BundlePerformanceReport sales={filteredSales} bundles={bundles} />
            </TabsContent>
            <TabsContent value="promotions">
                <PromotionsReport sales={filteredSales} products={products} />
            </TabsContent>
            <TabsContent value="sales-summary">
                 <SalesSummaryReport sales={filteredSales} />
            </TabsContent>
            <TabsContent value="peak-hours">
                <PeakHoursReport sales={filteredSales} />
            </TabsContent>
            <TabsContent value="shift-report">
                <ShiftReport sales={filteredSales} />
            </TabsContent>
        </Tabs>
    </div>
  );
}
