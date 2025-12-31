
'use client';

import { useMemo, useState } from 'react';
import { Sale } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DataTable } from '@/components/products/data-table';
import { columns as shiftReportColumns, ShiftReportData } from './shift-report-columns';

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

        if (!shiftMap[key]) {
            shiftMap[key] = {
                cashierName: cashierName,
                startTime: timestamp,
                endTime: timestamp,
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

        if (timestamp < shiftMap[key].startTime) {
            shiftMap[key].startTime = timestamp;
        }
        if (timestamp > shiftMap[key].endTime) {
            shiftMap[key].endTime = timestamp;
        }
    });

    return Object.entries(shiftMap).map(([shiftId, data]) => ({
        shiftId,
        ...data
    })).sort((a, b) => b.startTime.getTime() - a.startTime.getTime());
};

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
                />
            </CardContent>
        </Card>
    );
}
