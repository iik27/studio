'use client';

import { DataTable } from "@/components/products/data-table"
import { Button } from "@/components/ui/button"
import { PlusCircle, PackagePlus, Box } from "lucide-react"
import Link from "next/link"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { bundlesColumns } from "@/components/products/bundles-columns"
import { useData } from "@/context/data-context"
import { columns } from "@/components/products/columns"

export default function ProductsPage() {
  const { products, bundles } = useData();

  return (
    <div className="space-y-6">
        <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold tracking-tight">Produk</h1>
            <div className="flex gap-2">
                <Button asChild>
                    <Link href="/products/add">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Tambah Produk
                    </Link>
                </Button>
                 <Button asChild variant="outline">
                    <Link href="/products/bundles/add">
                        <PackagePlus className="mr-2 h-4 w-4" />
                        Buat Paket
                    </Link>
                </Button>
            </div>
        </div>
      
      <Tabs defaultValue="products">
        <TabsList>
          <TabsTrigger value="products">
            <Box className="mr-2 h-4 w-4" />
            Produk Satuan
          </TabsTrigger>
          <TabsTrigger value="bundles">
            <PackagePlus className="mr-2 h-4 w-4" />
            Paket (Bundles)
          </TabsTrigger>
        </TabsList>
        <TabsContent value="products">
          <DataTable 
            columns={columns} 
            data={products} 
            filterColumnId="name"
            filterPlaceholder="Filter produk..."
          />
        </TabsContent>
        <TabsContent value="bundles">
          <DataTable 
            columns={bundlesColumns} 
            data={bundles} 
            filterColumnId="name"
            filterPlaceholder="Filter paket..."
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
