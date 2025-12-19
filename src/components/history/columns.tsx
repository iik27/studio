"use client"

import { ColumnDef } from "@tanstack/react-table"
import { MoreHorizontal, ArrowUpDown, Printer } from "lucide-react"
import { format } from 'date-fns';

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Sale, Product } from "@/lib/types"
import { Badge } from "../ui/badge";
import { formatCurrency } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

const CellActions = ({ row }: { row: any }) => {
  const { toast } = useToast();

  const handleReprint = () => {
    console.log("Reprinting receipt for sale:", row.original.id);
    toast({
      title: "Mencetak ulang struk...",
      description: `Struk untuk penjualan ${row.original.id} sedang dicetak.`,
    });
  };

  return (
    <div className="text-right">
        <DropdownMenu>
        <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Buka menu</span>
            <MoreHorizontal className="h-4 w-4" />
            </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
            <DropdownMenuLabel>Aksi</DropdownMenuLabel>
            <DropdownMenuItem onClick={handleReprint}>
                <Printer className="mr-2 h-4 w-4" />
                Cetak Ulang Struk
            </DropdownMenuItem>
        </DropdownMenuContent>
        </DropdownMenu>
    </div>
  )
}

export const columns: ColumnDef<Sale>[] = [
  {
    accessorKey: "id",
    header: "ID Penjualan",
  },
  {
    accessorKey: "timestamp",
    header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Tanggal
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        )
      },
    cell: ({ row }) => {
        const date = new Date(row.getValue("timestamp"))
        return <div>{format(date, 'PPpp')}</div>
    }
  },
  {
    accessorKey: "items",
    header: "Item",
    cell: ({ row }) => {
      const items = row.original.items;
      return (
        <div>
          {items.map(orderItem => (
            <div key={orderItem.id} className="mb-2 last:mb-0">
              <p className="font-medium">{orderItem.quantity}x {orderItem.item.name}</p>
              {orderItem.item.type === 'bundle' && orderItem.selectedBundleProducts && (
                <div className='pl-3 mt-1 space-y-0.5 text-xs text-muted-foreground'>
                  {Object.values(orderItem.selectedBundleProducts).flat().map((prod: Product) => (
                      <p key={prod.id}>- {prod.name}</p>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      );
    },
  },
  {
    accessorKey: "cashierName",
    header: "Kasir",
  },
  {
    accessorKey: "total",
    header: () => <div className="text-right">Total</div>,
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue("total"))
      return <div className="text-right font-medium">{formatCurrency(amount)}</div>
    },
  },
  {
    accessorKey: "paymentMethod",
    header: "Metode Pembayaran",
    cell: ({ row }) => {
        return <Badge variant="outline">{row.getValue("paymentMethod")}</Badge>
    }
  },
  {
    id: "actions",
    cell: CellActions,
  },
]
