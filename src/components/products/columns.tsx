
"use client"

import { ColumnDef } from "@tanstack/react-table"
import { MoreHorizontal, ArrowUpDown, Pencil, Trash2, Info } from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Product, Voucher } from "@/lib/types"
import { Badge } from "../ui/badge"
import Image from "next/image"
import { formatCurrency } from "@/lib/utils"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { useData } from "@/context/data-context"
import { useToast } from "@/hooks/use-toast"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../ui/tooltip"


const CellActions = ({ row }: { row: any }) => {
    const product = row.original as Product;
    const { deleteProduct, vouchers } = useData();
    const { toast } = useToast();

    const activeVoucherUsingProduct = vouchers.find(v => 
        v.isActive && 
        v.type === 'bogo' && 
        (v.bogoBuyProductId === product.id || v.bogoGetProductId === product.id)
    );

    const handleDelete = () => {
        deleteProduct(product.id);
        toast({
            title: "Produk Dihapus",
            description: `Produk "${product.name}" telah dihapus.`,
        });
    };

    const DeleteTrigger = (
      <AlertDialogTrigger asChild>
          <DropdownMenuItem 
              className="text-destructive focus:bg-destructive/10 focus:text-destructive"
              disabled={!!activeVoucherUsingProduct}
              onSelect={(e) => {
                  if (activeVoucherUsingProduct) {
                      e.preventDefault();
                  }
              }}
          >
              <Trash2 className="mr-2 h-4 w-4" />
              Hapus
          </DropdownMenuItem>
      </AlertDialogTrigger>
    );

    return (
        <div className="text-right">
            <AlertDialog>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Buka menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Aksi</DropdownMenuLabel>
                        <DropdownMenuItem asChild>
                            <Link href={`/products/edit/${product.id}`}>
                                <Pencil className="mr-2 h-4 w-4" />
                                Ubah
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        {activeVoucherUsingProduct ? (
                            <TooltipProvider>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        {/* This div is necessary for the tooltip to work on a disabled item */}
                                        <div> 
                                            {DeleteTrigger}
                                        </div>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <div className="flex items-center gap-2">
                                          <Info className="h-4 w-4" />
                                          <p>Produk ini digunakan di voucher <span className="font-semibold">{activeVoucherUsingProduct.code}</span></p>
                                        </div>
                                    </TooltipContent>
                                </Tooltip>
                            </TooltipProvider>
                        ) : (
                            DeleteTrigger
                        )}
                    </DropdownMenuContent>
                </DropdownMenu>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Anda yakin ingin menghapus?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Tindakan ini tidak dapat dibatalkan. Ini akan menghapus produk
                            <span className="font-semibold"> {product.name} </span> secara permanen.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Batal</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
                            Hapus
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
};


export const columns: ColumnDef<Product>[] = [
  {
    accessorKey: "name",
    header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Produk
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        )
      },
    cell: ({ row }) => {
        const product = row.original
        return (
            <div className="flex items-center gap-3">
                <Image 
                    src={product.image} 
                    alt={product.name} 
                    width={40} 
                    height={40}
                    className="rounded-md object-cover aspect-square"
                />
                <span className="font-medium">{product.name}</span>
            </div>
        )
    }
  },
  {
    accessorKey: "category",
    header: "Kategori",
  },
  {
    accessorKey: "price",
    header: ({ column }) => {
        return (
          <div className="text-right">
            <Button
                variant="ghost"
                onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            >
                Harga
                <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
          </div>
        )
      },
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue("price"))
      return <div className="text-right font-medium">{formatCurrency(amount)}</div>
    },
  },
  {
    accessorKey: "stock",
    header: ({ column }) => {
        return (
          <div className="text-center">
             <Button
                variant="ghost"
                onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            >
                Stok
                <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
          </div>
        )
      },
    cell: ({ row }) => {
        const stock = parseInt(row.getValue("stock"))
        return (
            <div className="text-center">
                <Badge variant={stock === 0 ? "destructive" : stock < 20 ? "secondary" : "default"}>
                    {stock}
                </Badge>
            </div>
        )
    }
  },
  {
    id: "actions",
    cell: CellActions,
  },
]
