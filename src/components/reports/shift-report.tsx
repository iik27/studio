
'use client';

import { useMemo, useState } from 'react';
import { Sale } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DataTable } from '@/components/products/data-table';
import { columns as shiftReportColumns, ShiftReportData } from './shift-report-columns';
import { SalesDataTable } from '../history/sales-data-table';
import { columns as historyColumns } from '../history/columns';

const groupSalesByShift = (sales: Sale[]): ShiftReportData[] => {
    const shiftMap: { [key: string]: {
        cashierName: string;
        startTime: Date;
        endTime: Date;
        netRevenue: number;
        totalDiscount: number;
        transactionCount: number;
        sales: Sale[];
    } } = {};

    sales.forEach(sale => {
        const { shiftId, shiftLabel, cashierName, timestamp, total, tax, discount } = sale;
        const key = shiftId;
        const saleTime = new Date(timestamp);

        if (!shiftMap[key]) {
            shiftMap[key] = {
                cashierName: cashierName,
                startTime: saleTime,
                endTime: saleTime,
                netRevenue: 0,
                totalDiscount: 0,
                transactionCount: 0,
                sales: []
            };
        }

        const netRevenue = total - tax;
        shiftMap[key].netRevenue += netRevenue;
        shiftMap[key].totalDiscount += discount;
        shiftMap[key].transactionCount += 1;
        shiftMap[key].sales.push(sale);

        if (saleTime < shiftMap[key].startTime) {
            shiftMap[key].startTime = saleTime;
        }
        if (saleTime > shiftMap[key].endTime) {
            shiftMap[key].endTime = saleTime;
        }
    });

    return Object.entries(shiftMap).map(([shiftId, data]) => ({
        shiftId,
        ...data
    })).sort((a, b) => b.startTime.getTime() - a.startTime.getTime());
};

const renderSubComponent = ({ row }: { row: any }) => {
    const shiftData = row.original as ShiftReportData;
    return (
        <div className="p-4 bg-muted/50 rounded-md">
           <h4 className="font-semibold mb-2">Detail Transaksi Shift</h4>
          <SalesDataTable
            columns={historyColumns.filter(c => c.id !== 'actions')}
            data={shiftData.sales}
          />
        </div>
    )
}

export default function ShiftReport({ sales }: { sales: Sale[] }) {
    const shiftData = useMemo(() => {
        return groupSalesByShift(sales);
    }, [sales]);

    return (
        <Card className='mt-4'>
            <CardHeader>
                <CardTitle>Laporan Shift</CardTitle>
                <CardDescription>
                    Ringkasan penjualan berdasarkan sesi shift kasir. Klik panah untuk melihat detail transaksi.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <DataTable
                    columns={shiftReportColumns}
                    data={shiftData}
                    filterColumnId="cashierName"
                    filterPlaceholder="Cari berdasarkan nama kasir..."
                    renderSubComponent={renderSubComponent}
                />
            </CardContent>
        </Card>
    );
}
