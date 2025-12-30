
'use client';

import Image from 'next/image';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import type { Product, ProductBundle } from '@/lib/types';
import { ScrollArea } from '../ui/scroll-area';
import { Badge } from '../ui/badge';
import { formatCurrency } from '@/lib/utils';
import { Package, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import React from 'react';

interface ProductGridProps {
  items: (Product | ProductBundle)[];
  onProductSelect: (item: Product | ProductBundle) => void;
  onToggleFavorite: (id: string, type: 'product' | 'bundle') => void;
}

const ProductGrid = React.memo(function ProductGrid({ items, onProductSelect, onToggleFavorite }: ProductGridProps) {
  
  const handleFavoriteClick = (e: React.MouseEvent, id: string, type: 'product' | 'bundle') => {
    e.stopPropagation(); // Prevent card click event from firing
    onToggleFavorite(id, type);
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  }

  return (
    <ScrollArea className="h-full">
      <div className="grid grid-cols-2 @[28rem]:grid-cols-3 @[48rem]:grid-cols-4 @[64rem]:grid-cols-5 @[80rem]:grid-cols-6 @[96rem]:grid-cols-7 gap-4 pr-4 pb-4">
        {items.length === 0 && (
          <div className="col-span-full text-center text-muted-foreground py-10">
            Tidak ada item yang cocok.
          </div>
        )}
        {items.map((item, index) => {
          const isOutOfStock = 'stock' in item && item.stock <= 0;
          return (
            <Card
              key={item.id}
              onClick={() => !isOutOfStock && onProductSelect(item)}
              className={cn(
                "cursor-pointer hover:shadow-lg transition-shadow overflow-hidden group flex flex-col",
                isOutOfStock && "pointer-events-none opacity-50"
              )}
            >
              <CardContent className="p-0 relative">
                <div className="aspect-[4/3] overflow-hidden">
                  {item.image ? (
                    <Image
                      src={item.image}
                      alt={item.name}
                      width={400}
                      height={300}
                      priority={index < 8}
                      data-ai-hint="product image"
                      className="object-cover h-full w-full group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="h-full w-full bg-muted flex items-center justify-center">
                      <span className="text-3xl font-bold text-muted-foreground">{getInitials(item.name)}</span>
                    </div>
                  )}
                </div>
                 {isOutOfStock && (
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                    <Badge variant="destructive" className="text-sm">Habis</Badge>
                  </div>
                )}
                {!isOutOfStock && (
                  <button
                      onClick={(e) => handleFavoriteClick(e, item.id, item.type === 'bundle' ? 'bundle' : 'product')}
                      className="absolute top-2 right-2 h-8 w-8 rounded-full bg-background/60 p-1.5 text-yellow-400 backdrop-blur-sm transition-colors hover:bg-background/80"
                      aria-label="Toggle Favorite"
                  >
                      <Star className={cn('h-full w-full', item.isFavorite && 'fill-yellow-400')} />
                  </button>
                )}
                {item.type === 'bundle' && !isOutOfStock && (
                  <Badge variant="default" className="absolute top-2 left-2 flex items-center gap-1">
                    <Package className="h-3 w-3" />
                    Paket
                  </Badge>
                )}
                {'stock' in item && item.stock > 0 && item.stock <= 10 && item.type !== 'bundle' && (
                  <Badge variant="secondary" className="absolute bottom-2 left-2">Stok Tipis</Badge>
                )}
              </CardContent>
              <div className="flex-grow flex flex-col p-3 text-center">
                <CardHeader className="p-0 flex-grow justify-center">
                  <CardTitle className="text-sm font-medium leading-tight h-10 flex items-center justify-center">{item.name}</CardTitle>
                </CardHeader>
                <CardFooter className="p-0 pt-2 justify-center">
                  <p className="text-sm font-semibold text-primary">{formatCurrency(item.price)}</p>
                </CardFooter>
              </div>
            </Card>
          )
        })}
      </div>
    </ScrollArea>
  );
});

export default ProductGrid;
