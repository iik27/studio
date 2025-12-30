
'use client';

import { ColumnDef } from '@tanstack/react-table';
import { ArrowUpDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/utils';
import { Badge } from '../ui/badge';
import ProductImage from '../common/product-image';

export interface ProductPerformance {
  id: string;
  name: string;
  image: string;
  category: string;
  quantitySold: number;
  revenue: number;
  transactionCount: number;
}

export const columns: ColumnDef<ProductPerformance>[] = [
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
      const product = row.original;
      return (
        <div className="flex items-center gap-3">
          <ProductImage
              src={product.image}
              alt={product.name}
              name={product.name}
              className="w-10 h-10 rounded-md"
          />
          <span className="font-medium">{product.name}</span>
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
    accessorKey: 'quantitySold',
    header: ({ column }) => {
      return (
        <div className="text-right">
          <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}>
            Jumlah Terjual
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        </div>
      );
    },
    cell: ({ row }) => {
      const quantity = row.original.quantitySold;
      return <div className="text-right font-medium">{quantity.toLocaleString('id-ID')}</div>;
    },
  },
  {
    accessorKey: 'transactionCount',
    header: ({ column }) => {
      return (
        <div className="text-right">
          <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}>
            Jml. Transaksi
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        </div>
      );
    },
    cell: ({ row }) => {
      const count = row.original.transactionCount;
      return <div className="text-right">{count.toLocaleString('id-ID')}</div>;
    },
  },
  {
    accessorKey: 'revenue',
    header: ({ column }) => {
      return (
        <div className="text-right">
          <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}>
            Total Pendapatan
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        </div>
      );
    },
    cell: ({ row }) => {
      const revenue = row.original.revenue;
      return <div className="text-right font-bold">{formatCurrency(revenue)}</div>;
    },
  },
];
