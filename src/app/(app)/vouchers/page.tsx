import { vouchers } from "@/lib/data"
import { columns } from "@/components/vouchers/columns"
import { DataTable } from "@/components/products/data-table"
import { Button } from "@/components/ui/button"
import { PlusCircle } from "lucide-react"

export default function VouchersPage() {
  return (
    <div className="space-y-6">
        <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold tracking-tight">Voucher</h1>
            <Button>
                <PlusCircle className="mr-2 h-4 w-4" />
                Tambah Voucher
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
