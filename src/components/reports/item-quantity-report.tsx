
'use client';

import { useMemo } from 'react';
import { Sale, Product } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DataTable } from '@/components/products/data-table';
import { columns, ItemQuantityData } from './item-quantity-columns';

interface ItemQuantityReportProps {
  sales: Sale[];
  products: Product[];
}

export default function ItemQuantityReport({ sales, products }: ItemQuantityReportProps) {
  const itemQuantityData: ItemQuantityData[] = useMemo(() => {
    const quantityMap: { [id: string]: { product: Product, quantity: number } } = {};

    // Initialize map with all products
    products.forEach(p => {
      quantityMap[p.id] = { product: p, quantity: 0 };
    });

    // Aggregate quantities from all sales
    sales.forEach(sale => {
      sale.items.forEach(orderItem => {
        if (orderItem.item.type === 'product') {
          quantityMap[orderItem.item.id].quantity += orderItem.quantity;
        } else if (orderItem.item.type === 'bundle' && orderItem.selectedBundleProducts) {
          // "Unpack" the bundle and add quantities of individual products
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

    return Object.values(quantityMap)
        .filter(item => item.quantity > 0)
        .map(item => ({
            id: item.product.id,
            name: item.product.name,
            image: item.product.image,
            category: item.product.category,
            totalQuantitySold: item.quantity,
        }))
        .sort((a, b) => b.totalQuantitySold - a.totalQuantitySold);

  }, [sales, products]);

  return (
    <Card className='mt-4'>
      <CardHeader>
        <CardTitle>Laporan Kuantitas Item Terjual</CardTitle>
        <CardDescription>
          Total kuantitas setiap produk yang terjual, baik secara individual maupun di dalam paket. Penting untuk manajemen stok.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <DataTable
          columns={columns}
          data={itemQuantityData}
          filterColumnId="name"
          filterPlaceholder="Cari produk..."
        />
      </CardContent>
    </Card>
  );
}
