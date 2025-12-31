
'use client';

import { ColumnDef, flexRender } from '@tanstack/react-table';
import { ArrowUpDown, ChevronDown, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/utils';
import { format } from 'date-fns';
import { id as localeID } from 'date-fns/locale';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Sale } from '@/lib/types';
import { columns as historyColumns } from '@/components/history/columns';
import { SalesDataTable } from '@/components/history/sales-data-table';
import React from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';

export interface ShiftReportData {
  shiftId: string;
  cashierName: string;
  startTime: Date;
  endTime: Date;
  netRevenue: number;
  totalDiscount: number;
  transactionCount: number;
  sales: Sale[];
}

export const columns: ColumnDef<ShiftReportData>[] = [
  {
    id: 'expander',
    header: () => null,
    cell: ({ row }) => {
      return row.getCanExpand() ? (
        <button
          {...{
            onClick: row.getToggleExpandedHandler(),
            style: { cursor: 'pointer' },
          }}
          className='flex items-center justify-center'
        >
          {row.getIsExpanded() ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        </button>
      ) : null
    },
  },
  {
    accessorKey: 'cashierName',
    header: ({ column }) => (
      <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}>
        Kasir
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => (
      <div className="flex items-center gap-3">
        <Avatar className="h-9 w-9">
            <AvatarImage src={`https://avatar.vercel.sh/${row.original.cashierName}.png`} alt={row.original.cashierName} />
            <AvatarFallback>{row.original.cashierName.charAt(0)}</AvatarFallback>
        </Avatar>
        <span className="font-medium">{row.original.cashierName}</span>
      </div>
    ),
  },
  {
    accessorKey: 'startTime',
    header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}>
          Waktu Mulai
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
    ),
    cell: ({ row }) => format(row.original.startTime, 'PPP, HH:mm', { locale: localeID }),
  },
  {
    accessorKey: 'endTime',
    header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}>
          Waktu Selesai
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
    ),
    cell: ({ row }) => format(row.original.endTime, 'PPP, HH:mm', { locale: localeID }),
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
    accessorKey: 'totalDiscount',
    header: ({ column }) => (
      <div className="text-right">
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}>
          Total Diskon
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      </div>
    ),
    cell: ({ row }) => <div className="text-right">{formatCurrency(row.original.totalDiscount)}</div>,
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
];
