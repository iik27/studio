import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DollarSign, CreditCard, Users, Package } from "lucide-react"

const stats = [
    {
      title: "Total Pendapatan",
      value: "Rp45.231.890",
      change: "+20.1% dari bulan lalu",
      icon: DollarSign,
    },
    {
      title: "Total Penjualan",
      value: "+12,234",
      change: "+19% dari bulan lalu",
      icon: CreditCard,
    },
    {
      title: "Produk Terjual",
      value: "+2350",
      change: "+180.1% dari bulan lalu",
      icon: Package,
    },
    {
      title: "Pelanggan Baru",
      value: "+573",
      change: "+201 sejak jam terakhir",
      icon: Users,
    },
  ]
  

export default function StatsCards() {
    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => (
                <Card key={stat.title}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                    <stat.icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{stat.value}</div>
                    <p className="text-xs text-muted-foreground">{stat.change}</p>
                </CardContent>
                </Card>
            ))}
        </div>
    )
}
