'use client';

import { ClientOnlySalesDataTable } from "@/components/history/sales-data-table"
import { Button } from "@/components/ui/button"
import { columns } from "@/components/history/columns"
import { useData } from "@/context/data-context"
import { FileDown } from "lucide-react"

export default function SalesHistoryPage() {
  const { sales } = useData();

  return (
    <div className="space-y-6">
        <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold tracking-tight">Riwayat Penjualan</h1>
            <Button variant="outline">
                <FileDown className="mr-2 h-4 w-4" />
                Ekspor XLSX
            </Button>
        </div>
        <ClientOnlySalesDataTable columns={columns} data={sales} />
    </div>
  )
}
