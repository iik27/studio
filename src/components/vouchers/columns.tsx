"use client"

import { ColumnDef } from "@tanstack/react-table"
import { MoreHorizontal, ArrowUpDown, Pencil, Trash2, Clock, Calendar, ShoppingBag, Gift } from "lucide-react"
import { format } from "date-fns"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Voucher } from "@/lib/types"
import { Badge } from "../ui/badge"
import { formatCurrency } from "@/lib/utils"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../ui/tooltip"

const days = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export const columns: ColumnDef<Voucher>[] = [
  {
    accessorKey: "code",
    header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Kode
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        )
      },
    cell: ({ row }) => {
        return <Badge variant="secondary">{row.original.code}</Badge>
    }
  },
  {
    accessorKey: "type",
    header: "Detail Voucher",
    cell: ({ row }) => {
        const voucher = row.original;
        let detail = '';
        let icon = null;

        switch (voucher.type) {
            case 'fixed':
                detail = `Potongan ${formatCurrency(voucher.value)}`;
                icon = <Gift className="h-4 w-4 text-primary" />;
                break;
            case 'percentage':
                detail = `Diskon ${voucher.value}%`;
                icon = <Gift className="h-4 w-4 text-primary" />;
                break;
            case 'bogo':
                detail = `Beli ${voucher.bogoBuy} Gratis ${voucher.bogoGet}`;
                icon = <ShoppingBag className="h-4 w-4 text-primary" />;
                break;
        }

        return <div className="flex items-center gap-2">
            {icon}
            <span className="font-medium capitalize">{detail}</span>
        </div>;
    }
  },
  {
    accessorKey: "rules",
    header: "Aturan",
    cell: ({ row }) => {
        const voucher = row.original;
        const rules = [];

        if (voucher.minPurchase) {
            rules.push({ text: `Min. ${formatCurrency(voucher.minPurchase)}`, icon: <ShoppingBag className="h-3 w-3" /> });
        }
        if (voucher.validDays && voucher.validDays.length > 0 && voucher.validDays.length < 7) {
            const dayStr = voucher.validDays.map(d => days[d]).join(', ');
            rules.push({ text: dayStr, icon: <Calendar className="h-3 w-3" /> });
        }
        if (voucher.validFromHour !== undefined && voucher.validToHour !== undefined) {
            rules.push({ text: `${voucher.validFromHour.toString().padStart(2, '0')}:00 - ${voucher.validToHour.toString().padStart(2, '0')}:59`, icon: <Clock className="h-3 w-3" /> });
        }
        
        if (rules.length === 0) return <span className="text-muted-foreground">-</span>

        return (
            <TooltipProvider>
                <div className="flex items-center gap-2">
                    {rules.slice(0, 2).map((rule, i) => (
                        <Tooltip key={i}>
                            <TooltipTrigger>
                                <Badge variant="outline" className="flex items-center gap-1">
                                    {rule.icon}
                                </Badge>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>{rule.text}</p>
                            </TooltipContent>
                        </Tooltip>
                    ))}
                    {rules.length > 2 && (
                       <Tooltip>
                            <TooltipTrigger>
                               <Badge variant="outline">+{rules.length - 2}</Badge>
                            </TooltipTrigger>
                            <TooltipContent>
                                {rules.slice(2).map((rule, i) => <p key={i}>{rule.text}</p>)}
                            </TooltipContent>
                        </Tooltip>
                    )}
                </div>
            </TooltipProvider>
        )
    }
  },
  {
    accessorKey: "expiryDate",
    header: "Kedaluwarsa",
    cell: ({ row }) => {
        const date = new Date(row.getValue("expiryDate"))
        return <div>{format(date, 'PP')}</div>
    }
  },
  {
    accessorKey: "isActive",
    header: "Status",
    cell: ({ row }) => {
        const isActive = row.getValue("isActive");
        return (
            <Badge variant={isActive ? "default" : "destructive"}>
                {isActive ? "Aktif" : "Tidak Aktif"}
            </Badge>
        )
    }
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const voucher = row.original
 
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
                <DropdownMenuItem onClick={() => navigator.clipboard.writeText(voucher.id)}>
                    Salin ID voucher
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                    <Pencil className="mr-2 h-4 w-4" />
                    Ubah
                </DropdownMenuItem>
                <DropdownMenuItem className="text-destructive focus:bg-destructive/10 focus:text-destructive">
                    <Trash2 className="mr-2 h-4 w-4" />
                    Hapus
                </DropdownMenuItem>
            </DropdownMenuContent>
            </DropdownMenu>
        </div>
      )
    },
  },
]
