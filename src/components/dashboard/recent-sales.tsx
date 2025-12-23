'use client';

import {
    Avatar,
    AvatarFallback,
    AvatarImage,
  } from "@/components/ui/avatar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { Sale } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
  
interface RecentSalesProps {
    sales: Sale[];
}

export default function RecentSales({ sales }: RecentSalesProps) {
    const recentSales = sales.slice(0, 5)

    return (
        <Card>
            <CardHeader>
                <CardTitle>Penjualan Terkini</CardTitle>
                <CardDescription>
                    Menampilkan 5 transaksi terakhir yang berhasil.
                </CardDescription>
            </CardHeader>
            <CardContent>
             {recentSales.length === 0 ? (
                <div className="flex items-center justify-center h-24">
                  <p className="text-sm text-muted-foreground">Tidak ada penjualan.</p>
                </div>
              ) : (
                <div className="space-y-8">
                    {recentSales.map((sale) => (
                        <div key={sale.id} className="flex items-center">
                            <Avatar className="h-9 w-9">
                                <AvatarImage src={`https://avatar.vercel.sh/${sale.cashierId}.png`} alt="Avatar" />
                                <AvatarFallback>{sale.cashierName.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div className="ml-4 space-y-1">
                                <p className="text-sm font-medium leading-none">{sale.cashierName}</p>
                                <p className="text-sm text-muted-foreground">
                                    ID: {sale.id.split('-').pop()}
                                </p>
                            </div>
                            <div className="ml-auto font-medium">+{formatCurrency(sale.total)}</div>
                        </div>
                    ))}
                </div>
              )}
            </CardContent>
        </Card>
    )
}
