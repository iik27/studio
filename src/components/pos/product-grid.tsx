import Image from 'next/image';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import type { Product } from '@/lib/types';
import { ScrollArea } from '../ui/scroll-area';
import { Badge } from '../ui/badge';
import { formatCurrency } from '@/lib/utils';

interface ProductGridProps {
  products: Product[];
  onProductSelect: (product: Product) => void;
}

export default function ProductGrid({ products, onProductSelect }: ProductGridProps) {
  return (
    <ScrollArea className="h-full">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 pr-4 pb-4">
        {products.length === 0 && (
          <div className="col-span-full text-center text-muted-foreground py-10">
            Tidak ada produk yang cocok.
          </div>
        )}
        {products.map((product) => (
          <Card
            key={product.id}
            onClick={() => onProductSelect(product)}
            className="cursor-pointer hover:shadow-lg transition-shadow overflow-hidden group"
          >
            <CardContent className="p-0 relative">
              <Image
                src={product.image}
                alt={product.name}
                width={400}
                height={300}
                data-ai-hint="product image"
                className="object-cover aspect-[4/3] w-full group-hover:scale-105 transition-transform duration-300"
              />
              {product.stock <= 0 && (
                <Badge variant="destructive" className="absolute top-2 right-2">Habis</Badge>
              )}
               {product.stock > 0 && product.stock <= 10 && (
                <Badge variant="secondary" className="absolute top-2 right-2">Stok Tipis</Badge>
              )}
            </CardContent>
            <CardHeader className="p-3">
              <CardTitle className="text-sm font-medium truncate">{product.name}</CardTitle>
            </CardHeader>
            <CardFooter className="p-3 pt-0">
              <p className="text-base sm:text-lg font-semibold text-primary">{formatCurrency(product.price)}</p>
            </CardFooter>
          </Card>
        ))}
      </div>
    </ScrollArea>
  );
}

    