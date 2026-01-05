
'use client';

import { ColumnDef } from '@tanstack/react-table';
import { ArrowUpDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '../ui/badge';
import ProductImage from '../common/product-image';

export interface ItemQuantityData {
  id: string;
  name: string;
  image: string;
  category: string;
  totalQuantitySold: number;
}

export const columns: ColumnDef<ItemQuantityData>[] = [
  {
    accessorKey: 'name',
    header: ({ column }) => {
      return (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}>
          Produk
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const item = row.original;
      return (
        <div className="flex items-center gap-3">
          <ProductImage
              src={item.image}
              alt={item.name}
              name={item.name}
              className="w-10 h-10 rounded-md"
          />
          <span className="font-medium">{item.name}</span>
        </div>
      );
    },
  },
  {
    accessorKey: 'category',
    header: 'Kategori',
    cell: ({ row }) => {
        return <Badge variant="outline">{row.original.category}</Badge>
    }
  },
  {
    accessorKey: 'totalQuantitySold',
    header: ({ column }) => {
      return (
        <div className="text-right">
          <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}>
            Total Kuantitas Terjual
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        </div>
      );
    },
    cell: ({ row }) => {
      const quantity = row.original.totalQuantitySold;
      return <div className="text-right font-bold text-lg">{quantity.toLocaleString('id-ID')}</div>;
    },
  },
];
