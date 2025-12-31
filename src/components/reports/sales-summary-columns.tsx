
'use client';

import { ColumnDef } from '@tanstack/react-table';
import { ArrowUpDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/utils';
import { format, parseISO } from 'date-fns';

export interface SalesSummaryData {
  period: string;
  totalRevenue: number;
  totalTax: number;
  netRevenue: number;
  transactionCount: number;
  averageTransaction: number;
}

const formatPeriod = (period: string) => {
    if (period.includes('-W')) { // Weekly
        const [year, week] = period.split('-W');
        return `Minggu ${parseInt(week, 10)}, ${year}`;
    }
    if (period.length === 7 && period.includes('-')) { // Monthly
        const [year, month] = period.split('-');
        return format(new Date(parseInt(year), parseInt(month) - 1), 'MMMM yyyy');
    }
    // Daily
    return format(parseISO(period), 'PPP');
}

export const columns: ColumnDef<SalesSummaryData>[] = [
  {
    accessorKey: 'period',
    header: ({ column }) => {
      return (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}>
          Periode
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
        return <div className="font-medium">{formatPeriod(row.original.period)}</div>;
    }
  },
  {
    accessorKey: 'netRevenue',
    header: ({ column }) => (
      <div className="text-right">
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}>
          Pendapatan Bersih
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      </div>
    ),
    cell: ({ row }) => <div className="text-right font-bold">{formatCurrency(row.original.netRevenue)}</div>,
  },
  {
    accessorKey: 'totalTax',
    header: ({ column }) => (
      <div className="text-right">
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}>
          Pajak
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      </div>
    ),
    cell: ({ row }) => <div className="text-right">{formatCurrency(row.original.totalTax)}</div>,
  },
  {
    accessorKey: 'totalRevenue',
    header: ({ column }) => (
      <div className="text-right">
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}>
          Pendapatan Kotor
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      </div>
    ),
    cell: ({ row }) => <div className="text-right font-semibold">{formatCurrency(row.original.totalRevenue)}</div>,
  },
  {
    accessorKey: 'transactionCount',
    header: ({ column }) => (
      <div className="text-right">
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}>
          Jml. Transaksi
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      </div>
    ),
    cell: ({ row }) => <div className="text-right">{row.original.transactionCount.toLocaleString('id-ID')}</div>,
  },
  {
    accessorKey: 'averageTransaction',
    header: ({ column }) => (
      <div className="text-right">
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}>
          Rata-Rata Transaksi (Net)
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      </div>
    ),
    cell: ({ row }) => <div className="text-right">{formatCurrency(row.original.averageTransaction)}</div>,
  },
];
