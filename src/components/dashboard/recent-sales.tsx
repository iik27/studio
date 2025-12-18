import {
    Avatar,
    AvatarFallback,
    AvatarImage,
  } from "@/components/ui/avatar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { sales } from "@/lib/data"
import { formatCurrency } from "@/lib/utils";
  
export default function RecentSales() {
    const recentSales = sales.slice(0, 5)

    return (
        <Card className="lg:col-span-3">
            <CardHeader>
                <CardTitle>Penjualan Terkini</CardTitle>
                <CardDescription>
                    Anda melakukan {sales.length} penjualan bulan ini.
                </CardDescription>
            </CardHeader>
            <CardContent>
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
                                Sale ID: {sale.id}
                            </p>
                        </div>
                        <div className="ml-auto font-medium">+{formatCurrency(sale.total)}</div>
                    </div>
                ))}
            </div>
            </CardContent>
        </Card>
    )
}
