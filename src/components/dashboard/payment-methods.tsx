
'use client';

import { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Sale } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import { Coins, CreditCard, Wallet, Scan } from 'lucide-react';
import React from 'react';

type PaymentMethod = 'Cash' | 'Credit Card' | 'E-Wallet' | 'QRIS';

const paymentMethodDetails: { [key in PaymentMethod]: { icon: React.ElementType } } = {
    'Cash': { icon: Coins },
    'Credit Card': { icon: CreditCard },
    'E-Wallet': { icon: Wallet },
    'QRIS': { icon: Scan },
};

interface PaymentMethodsProps {
    sales: Sale[];
}

export default function PaymentMethods({ sales }: PaymentMethodsProps) {
    const paymentData = useMemo(() => {
        const data: { [key in PaymentMethod]: { count: number, revenue: number } } = {
            'Cash': { count: 0, revenue: 0 },
            'Credit Card': { count: 0, revenue: 0 },
            'E-Wallet': { count: 0, revenue: 0 },
            'QRIS': { count: 0, revenue: 0 },
        };
        
        let totalRevenue = 0;

        sales.forEach(sale => {
            if (sale.status !== 'Refunded') {
                if (data[sale.paymentMethod]) {
                    const netRevenue = sale.total - sale.tax;
                    data[sale.paymentMethod].count += 1;
                    data[sale.paymentMethod].revenue += netRevenue;
                    totalRevenue += netRevenue;
                }
            }
        });

        if (totalRevenue === 0) return [];

        return (Object.entries(data) as [PaymentMethod, { count: number, revenue: number }][])
            .map(([method, values]) => ({
                method,
                ...values,
                percentage: (values.revenue / totalRevenue) * 100,
            }))
            .sort((a,b) => b.revenue - a.revenue);
            
    }, [sales]);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Metode Pembayaran (Net)</CardTitle>
                <CardDescription>Distribusi pendapatan bersih berdasarkan metode pembayaran.</CardDescription>
            </CardHeader>
            <CardContent>
                {paymentData.length === 0 ? (
                    <div className="flex items-center justify-center h-24">
                        <p className="text-sm text-muted-foreground">Data tidak tersedia.</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {paymentData.map(item => {
                            if (item.count === 0) return null;
                            const Icon = paymentMethodDetails[item.method].icon;
                            return (
                                <div key={item.method}>
                                    <div className="flex justify-between items-center mb-1">
                                        <div className="flex items-center gap-2">
                                            <Icon className="h-4 w-4 text-muted-foreground" />
                                            <span className="text-sm font-medium">{item.method}</span>
                                        </div>
                                        <span className="text-sm font-semibold">{formatCurrency(item.revenue)}</span>
                                    </div>
                                    <Progress value={item.percentage} aria-label={`${item.method} ${item.percentage.toFixed(0)}%`} />
                                </div>
                            )
                        })}
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
