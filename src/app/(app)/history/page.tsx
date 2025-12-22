'use client';

import { SalesDataTable } from "@/components/history/sales-data-table"
import { Button } from "@/components/ui/button"
import { columns } from "@/components/history/columns"
import { useData } from "@/context/data-context"
import { FileDown } from "lucide-react"
import { useState, useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function SalesHistoryPage() {
  const { sales } = useData();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  return (
    <div className="space-y-6">
        <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold tracking-tight">Riwayat Penjualan</h1>
            <Button variant="outline">
                <FileDown className="mr-2 h-4 w-4" />
                Ekspor XLSX
            </Button>
        </div>
        {isClient ? (
            <SalesDataTable columns={columns} data={sales} />
        ) : (
            <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
                <div className="flex flex-col sm:flex-row items-center p-4 gap-4">
                    <Skeleton className="h-10 w-full sm:max-w-sm" />
                    <Skeleton className="h-10 w-full sm:w-[300px]" />
                </div>
                <div className="p-4">
                    <Skeleton className="h-[400px] w-full" />
                </div>
                 <div className="flex items-center justify-end space-x-2 p-4">
                    <Skeleton className="h-9 w-24" />
                    <Skeleton className="h-9 w-24" />
                </div>
            </div>
        )}
    </div>
  )
}
