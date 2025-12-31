
'use client';

import { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Sale, Product, ProductBundle } from '@/lib/types';
import { Badge } from '../ui/badge';
import { ScrollArea } from '../ui/scroll-area';
import ProductImage from '../common/product-image';

interface TopProductsProps {
  sales: Sale[];
  allItems: (Product | ProductBundle)[];
}

export default function TopProducts({ sales, allItems }: TopProductsProps) {
  const topProducts = useMemo(() => {
    const itemCount: { [key: string]: number } = {};

    // Only count items as they are sold (as units)
    sales.forEach(sale => {
        if (sale.status === 'Refunded') return;
        
        sale.items.forEach(orderItem => {
            const itemId = orderItem.item.id;
            itemCount[itemId] = (itemCount[itemId] || 0) + orderItem.quantity;
        });
    });

    const sortedProducts = Object.entries(itemCount)
      .map(([id, quantity]) => {
        const product = allItems.find(p => p.id === id);
        return { ...product, quantity };
      })
      .filter(p => p.id) // Filter out any unfound products
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 10);

    return sortedProducts;

  }, [sales, allItems]);

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Item Terlaris</CardTitle>
        <CardDescription>
          Item yang paling banyak terjual sebagai unit (produk & paket).
        </CardDescription>
      </CardHeader>
      <CardContent>
        {topProducts.length === 0 ? (
          <div className="flex items-center justify-center h-24">
            <p className="text-sm text-muted-foreground">Data tidak tersedia.</p>
          </div>
        ) : (
          <ScrollArea className="h-[350px]">
            <div className="space-y-4 pr-4">
              {topProducts.map((product, index) => (
                <div key={product.id || index} className="flex items-center gap-4">
                  <ProductImage
                    src={product.image || ''}
                    alt={product.name || 'Produk'}
                    name={product.name || 'Produk'}
                    className="h-12 w-12 rounded-md flex-shrink-0 aspect-square"
                  />
                  <div className="flex-1">
                    <p className="font-medium truncate">{product.name}</p>
                    <p className="text-sm text-muted-foreground">{product.type === 'bundle' ? 'Paket' : (product as Product).category}</p>
                  </div>
                  <Badge variant="secondary" className="text-base">
                    {product.quantity}x
                  </Badge>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}
