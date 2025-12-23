'use client';

import { useMemo } from 'react';
import { useData } from '@/context/data-context';
import { Product, ProductBundle } from '@/lib/types';
import { DataTable } from '@/components/products/data-table';
import { columns, ProductPerformance } from '@/components/reports/product-performance-columns';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function ReportsPage() {
  const { sales, products, bundles } = useData();

  const productPerformanceData: ProductPerformance[] = useMemo(() => {
    const performanceMap: { [id: string]: ProductPerformance } = {};
    const allItems: (Product | ProductBundle)[] = [...products, ...bundles];

    // Initialize map with all products and bundles
    allItems.forEach(item => {
      performanceMap[item.id] = {
        id: item.id,
        name: item.name,
        image: item.image,
        category: item.type === 'bundle' ? 'Paket' : item.category,
        quantitySold: 0,
        revenue: 0,
        transactionCount: 0,
      };
    });

    sales.forEach(sale => {
      if (sale.status === 'Refunded') return;

      const productsInSale = new Set<string>();

      sale.items.forEach(orderItem => {
        const processProduct = (productId: string, quantity: number, price: number) => {
            if (!performanceMap[productId]) return;

            performanceMap[productId].quantitySold += quantity;
            performanceMap[productId].revenue += price * quantity;

            if (!productsInSale.has(productId)) {
                performanceMap[productId].transactionCount += 1;
                productsInSale.add(productId);
            }
        };

        if (orderItem.item.type === 'product' || !orderItem.item.type) {
            processProduct(orderItem.item.id, orderItem.quantity, orderItem.finalPrice);
        } else if (orderItem.item.type === 'bundle' && orderItem.selectedBundleProducts) {
             Object.values(orderItem.selectedBundleProducts).forEach(category => {
                Object.values(category).forEach(({ product: bundledProduct, quantity }) => {
                    // For bundles, we track the individual items sold within them
                    // Revenue contribution is tricky, so for simplicity, we don't add to revenue here to avoid double counting
                    if (performanceMap[bundledProduct.id]) {
                        performanceMap[bundledProduct.id].quantitySold += quantity * orderItem.quantity;
                        if (!productsInSale.has(bundledProduct.id)) {
                             performanceMap[bundledProduct.id].transactionCount += 1;
                             productsInSale.add(bundledProduct.id);
                        }
                    }
                });
            });
            // Also track the sale of the bundle itself
            if(performanceMap[orderItem.item.id]) {
                 performanceMap[orderItem.item.id].quantitySold += orderItem.quantity;
                 performanceMap[orderItem.item.id].revenue += orderItem.finalPrice * orderItem.quantity;
                 if (!productsInSale.has(orderItem.item.id)) {
                    performanceMap[orderItem.item.id].transactionCount += 1;
                    productsInSale.add(orderItem.item.id);
                }
            }
        }
      });
    });

    return Object.values(performanceMap);
  }, [sales, products, bundles]);

  return (
    <div className="space-y-6">
        <h1 className="text-3xl font-bold tracking-tight">Laporan Performa Produk</h1>
        <Card>
            <CardHeader>
                <CardTitle>Analisis Penjualan Produk</CardTitle>
                <CardDescription>
                    Rincian performa untuk setiap produk dan paket yang dijual.
                </CardDescription>
            </CardHeader>
            <CardContent>
                 <DataTable
                    columns={columns}
                    data={productPerformanceData}
                    filterColumnId="name"
                    filterPlaceholder="Cari produk atau paket..."
                />
            </CardContent>
        </Card>
    </div>
  );
}
