"use client"

import { ColumnDef } from "@tanstack/react-table"
import { MoreHorizontal, ArrowUpDown, Pencil, Trash2 } from "lucide-react"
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
    header: "Tipe",
    cell: ({ row }) => {
        const type = row.original.type;
        return <span className="capitalize">{type}</span>;
    }
  },
  {
    accessorKey: "value",
    header: () => <div className="text-right">Nilai</div>,
    cell: ({ row }) => {
      const voucher = row.original
      const formatted = voucher.type === 'percentage'
        ? `${voucher.value}%`
        : formatCurrency(voucher.value);
 
      return <div className="text-right font-medium">{formatted}</div>
    },
  },
  {
    accessorKey: "expiryDate",
    header: "Tanggal Kedaluwarsa",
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
