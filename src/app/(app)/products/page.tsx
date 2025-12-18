import { products } from "@/lib/data"
import { columns } from "@/components/products/columns"
import { DataTable } from "@/components/products/data-table"
import { Button } from "@/components/ui/button"
import { PlusCircle } from "lucide-react"
import Link from "next/link"

export default function ProductsPage() {
  return (
    <div className="space-y-6">
        <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold tracking-tight">Produk</h1>
            <Button asChild>
                <Link href="/products/add">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Tambah Produk
                </Link>
            </Button>
        </div>
      <DataTable 
        columns={columns} 
        data={products} 
        filterColumnId="name"
        filterPlaceholder="Filter produk..."
      />
    </div>
  )
}
