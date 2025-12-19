import Image from 'next/image';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import type { Product, ProductBundle } from '@/lib/types';
import { ScrollArea } from '../ui/scroll-area';
import { Badge } from '../ui/badge';
import { formatCurrency } from '@/lib/utils';
import { Package } from 'lucide-react';

interface ProductGridProps {
  items: (Product | ProductBundle)[];
  onProductSelect: (item: Product | ProductBundle) => void;
}

export default function ProductGrid({ items, onProductSelect }: ProductGridProps) {
  return (
    <ScrollArea className="h-full">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4 pr-4 pb-4">
        {items.length === 0 && (
          <div className="col-span-full text-center text-muted-foreground py-10">
            Tidak ada item yang cocok.
          </div>
        )}
        {items.map((item) => (
          <Card
            key={item.id}
            onClick={() => onProductSelect(item)}
            className="cursor-pointer hover:shadow-lg transition-shadow overflow-hidden group flex flex-col"
          >
            <CardContent className="p-0 relative">
              <Image
                src={item.image}
                alt={item.name}
                width={400}
                height={300}
                data-ai-hint="product image"
                className="object-cover aspect-[4/3] w-full group-hover:scale-105 transition-transform duration-300"
              />
              {item.type === 'bundle' && (
                <Badge variant="default" className="absolute top-2 left-2 flex items-center gap-1">
                  <Package className="h-3 w-3" />
                  Paket
                </Badge>
              )}
              {'stock' in item && item.stock <= 0 && (
                <Badge variant="destructive" className="absolute top-2 right-2">Habis</Badge>
              )}
               {'stock' in item && item.stock > 0 && item.stock <= 10 && (
                <Badge variant="secondary" className="absolute top-2 right-2">Stok Tipis</Badge>
              )}
            </CardContent>
            <div className="flex-grow flex flex-col p-3">
              <CardHeader className="p-0 flex-grow">
                <CardTitle className="text-sm font-medium leading-tight h-10 flex items-center">{item.name}</CardTitle>
              </CardHeader>
              <CardFooter className="p-0 pt-2">
                <p className="text-base sm:text-lg font-semibold text-primary">{formatCurrency(item.price)}</p>
              </CardFooter>
            </div>
          </Card>
        ))}
      </div>
    </ScrollArea>
  );
}
