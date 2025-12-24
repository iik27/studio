
"use client"

import { useState } from "react";
import { ColumnDef } from "@tanstack/react-table"
import { MoreHorizontal, ArrowUpDown, Printer, RefreshCcw, ShieldAlert } from "lucide-react"
import { format } from 'date-fns';
import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sale } from "@/lib/types"
import { Badge } from "../ui/badge";
import { formatCurrency } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useData } from "@/context/data-context";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

const CellActions = ({ row }: { row: any }) => {
  const sale = row.original as Sale;
  const { toast } = useToast();
  const { refundSale } = useData();

  const [isRefundOpen, setIsRefundOpen] = useState(false);
  const [verificationCode, setVerificationCode] = useState("");
  const [refundReason, setRefundReason] = useState("");

  const handleReprint = () => {
    toast({
      title: "Mencetak ulang struk...",
      description: `Struk untuk penjualan ${sale.id} sedang dicetak.`,
    });
  };

  const handleRefund = () => {
    // In a real app, the verification code would be more secure.
    if (verificationCode !== '1234') {
        toast({
            variant: 'destructive',
            title: "Kode Verifikasi Salah",
            description: "Silakan minta manajer untuk memasukkan kode yang benar."
        });
        return;
    }
     if (!refundReason) {
        toast({
            variant: 'destructive',
            title: "Alasan Diperlukan",
            description: "Harap masukkan alasan pembatalan/refund."
        });
        return;
    }

    const result = refundSale(sale.id, refundReason);

    if (result) {
        const restoredItemsDescription = result.restoredItems
            .map(item => `${item.quantity}x ${item.name}`)
            .join(', ');

        toast({
            title: "Transaksi Dibatalkan",
            description: (
                <div>
                    <p className="mb-2">Penjualan ${sale.id} berhasil dibatalkan.</p>
                    {restoredItemsDescription && (
                      <p><strong>Stok dikembalikan:</strong> {restoredItemsDescription}.</p>
                    )}
                </div>
            )
        });
    }

    setIsRefundOpen(false);
    setVerificationCode("");
    setRefundReason("");
  };

  return (
    <div className="text-right">
        <AlertDialog open={isRefundOpen} onOpenChange={setIsRefundOpen}>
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
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  onClick={() => setIsRefundOpen(true)} 
                  disabled={sale.status === 'Refunded'}
                  className="text-destructive focus:bg-destructive/10 focus:text-destructive"
                >
                    <RefreshCcw className="mr-2 h-4 w-4" />
                    Refund/Batalkan
                </DropdownMenuItem>
            </DropdownMenuContent>
            </DropdownMenu>

             <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Batalkan Transaksi #{sale.id}?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Tindakan ini akan mengembalikan stok dan menandai transaksi sebagai dibatalkan. Tindakan ini tidak dapat diurungkan.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="refund-reason">Alasan Pembatalan</Label>
                        <Input 
                            id="refund-reason" 
                            placeholder="cth. Pelanggan berubah pikiran"
                            value={refundReason}
                            onChange={(e) => setRefundReason(e.target.value)}
                        />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="verification-code">Kode Verifikasi Manajer</Label>
                        <Input 
                            id="verification-code" 
                            type="password" 
                            placeholder="Masukkan kode 4 digit"
                            value={verificationCode}
                            onChange={(e) => setVerificationCode(e.target.value)}
                        />
                    </div>
                </div>
                <AlertDialogFooter>
                    <AlertDialogCancel>Batal</AlertDialogCancel>
                    <AlertDialogAction onClick={handleRefund} className="bg-destructive hover:bg-destructive/90">
                        Konfirmasi Pembatalan
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    </div>
  )
}

export const columns: ColumnDef<Sale>[] = [
  {
    accessorKey: "id",
    header: "ID Penjualan",
    cell: ({ row }) => {
        const sale = row.original;
        return <span className={cn(sale.status === 'Refunded' && 'line-through text-muted-foreground')}>{sale.id}</span>
    }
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
        return <div className={cn(row.original.status === 'Refunded' && 'line-through text-muted-foreground')}>{format(date, 'PPpp')}</div>
    }
  },
  {
    accessorKey: "shiftLabel",
    header: "Shift",
    cell: ({ row }) => {
        const { shiftLabel, status } = row.original;
        return <Badge variant="outline" className={cn(status === 'Refunded' && 'line-through text-muted-foreground')}>{shiftLabel}</Badge>
    }
  },
  {
    accessorKey: "items",
    header: "Item",
    cell: ({ row }) => {
      const { items, status } = row.original;
      return (
        <div className={cn(status === 'Refunded' && 'line-through text-muted-foreground')}>
          {items.map(orderItem => (
            <div key={orderItem.id} className="mb-2 last:mb-0">
              <p className="font-medium">{orderItem.quantity}x {orderItem.item.name}</p>
               {orderItem.notes && (
                <p className="text-xs text-muted-foreground italic">Catatan: {orderItem.notes}</p>
              )}
              {orderItem.item.type === 'bundle' && orderItem.selectedBundleProducts && (
                <div className='pl-3 mt-1 space-y-0.5 text-xs text-muted-foreground/80'>
                   {Object.values(orderItem.selectedBundleProducts).flatMap(category => Object.values(category)).map(({ product, quantity }) => (
                        <p key={product.id}>{quantity}x {product.name}</p>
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
    cell: ({ row }) => {
        const { cashierName, status } = row.original;
        return <span className={cn(status === 'Refunded' && 'line-through text-muted-foreground')}>{cashierName}</span>
    }
  },
  {
    accessorKey: "total",
    header: () => <div className="text-right">Total</div>,
    cell: ({ row }) => {
      const { total, status } = row.original;
      return <div className={cn("text-right font-medium", status === 'Refunded' && 'line-through text-muted-foreground')}>{formatCurrency(total)}</div>
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
        const sale = row.original;
        if (sale.status === 'Refunded') {
            return (
                <div className="flex items-center gap-2">
                    <Badge variant="destructive">Refunded</Badge>
                     {sale.refundReason && (
                         <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger>
                                    <ShieldAlert className="h-4 w-4 text-destructive" />
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p>Alasan: {sale.refundReason}</p>
                                </TooltipContent>
                            </Tooltip>
                         </TooltipProvider>
                     )}
                </div>
            )
        }
        return <Badge variant="outline">{sale.paymentMethod}</Badge>
    }
  },
  {
    id: "actions",
    cell: CellActions,
  },
]
