'use client';

import { useData } from "@/context/data-context"
import { columns } from "@/components/vouchers/columns"
import { DataTable } from "@/components/products/data-table"
import { Button } from "@/components/ui/button"
import { PlusCircle } from "lucide-react"
import Link from "next/link"

export default function VouchersPage() {
  const { vouchers } = useData();

  return (
    <div className="space-y-6">
        <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold tracking-tight">Voucher</h1>
            <Button asChild>
              <Link href="/vouchers/add">
                <PlusCircle className="mr-2 h-4 w-4" />
                Tambah Voucher
              </Link>
            </Button>
        </div>
      <DataTable 
        columns={columns} 
        data={vouchers} 
        filterColumnId="code"
        filterPlaceholder="Filter berdasarkan kode..."
      />
    </div>
  )
}
