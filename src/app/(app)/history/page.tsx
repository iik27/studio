
'use client';

import { SalesDataTable } from "@/components/history/sales-data-table"
import { Button } from "@/components/ui/button"
import { columns } from "@/components/history/columns"
import { useData } from "@/context/data-context"
import { FileDown } from "lucide-react"
import { exportToExcel } from "@/lib/utils";
import { format } from "date-fns";
import type { OrderItem } from "@/lib/types";

export default function SalesHistoryPage() {
  const { sales } = useData();

  const handleExport = () => {
    const flattenedData: any[] = [];
    
    sales.forEach(sale => {
        const baseSaleData = {
            'ID Penjualan': sale.id,
            'Tanggal': format(new Date(sale.timestamp), 'yyyy-MM-dd HH:mm:ss'),
            'Kasir': sale.cashierName,
            'Shift': sale.shiftLabel,
            'Metode Pembayaran': sale.paymentMethod,
            'Status': sale.status,
            'Alasan Refund': sale.refundReason || '-',
            'Subtotal Penjualan': sale.subtotal,
            'Diskon Penjualan': sale.discount,
            'Pajak Penjualan': sale.tax,
            'Total Penjualan': sale.total,
        };

        sale.items.forEach(item => {
            const itemData = {
                ...baseSaleData,
                'Item ID': item.item.id,
                'Nama Item': item.item.name,
                'Kategori': item.item.type === 'bundle' ? 'Paket' : item.item.category,
                'Jumlah': item.quantity,
                'Harga Satuan': item.item.price,
                'Harga Final Satuan': item.finalPrice,
                'Total Item': item.quantity * item.finalPrice,
                'Catatan Item': item.notes || '-',
            };
            flattenedData.push(itemData);

            if (item.item.type === 'bundle' && item.selectedBundleProducts) {
                Object.values(item.selectedBundleProducts).forEach(category => {
                    Object.values(category).forEach(({ product, quantity }) => {
                        const subItemData = {
                            ...baseSaleData,
                            'Item ID': product.id,
                            'Nama Item': `  - ${product.name}`, // Indent
                            'Kategori': product.category,
                            'Jumlah': quantity * item.quantity, // Total quantity of sub-item
                            'Harga Satuan': 0,
                            'Harga Final Satuan': 0,
                            'Total Item': 0,
                            'Catatan Item': 'Bagian dari paket',
                        };
                         flattenedData.push(subItemData);
                    });
                });
            }
        });
    });

    exportToExcel(flattenedData, 'Riwayat_Penjualan', 'Penjualan');
  }

  return (
    <div className="space-y-6">
        <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold tracking-tight">Riwayat Penjualan</h1>
            <Button variant="outline" onClick={handleExport} disabled={sales.length === 0}>
                <FileDown className="mr-2 h-4 w-4" />
                Ekspor XLSX
            </Button>
        </div>
        <SalesDataTable columns={columns} data={sales} />
    </div>
  )
}
