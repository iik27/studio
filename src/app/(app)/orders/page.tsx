'use client';

import { useData } from "@/context/data-context";
import { OnlineOrder, OnlineOrderStatus } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { formatCurrency } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Grab, Globe, Utensils, CheckCircle } from "lucide-react";
import React from "react";

const statusColumns: { status: OnlineOrderStatus, title: string }[] = [
    { status: 'Baru', title: 'Pesanan Baru' },
    { status: 'Disiapkan', title: 'Sedang Disiapkan' },
    { status: 'Siap Diambil', title: 'Siap Diambil' },
    { status: 'Selesai', title: 'Selesai' },
];

const sourceIcons: { [key: string]: React.ElementType } = {
    GoFood: Utensils,
    GrabFood: Grab,
    Web: Globe,
};

const OrderCard = ({ order, onStatusChange }: { order: OnlineOrder, onStatusChange: (id: string, status: OnlineOrderStatus) => void }) => {
    const SourceIcon = sourceIcons[order.source];

    const getNextStatus = (): OnlineOrderStatus | null => {
        switch (order.status) {
            case 'Baru': return 'Disiapkan';
            case 'Disiapkan': return 'Siap Diambil';
            case 'Siap Diambil': return 'Selesai';
            default: return null;
        }
    };
    
    const nextStatus = getNextStatus();

    return (
        <Card className="flex flex-col flex-shrink-0">
            <CardHeader className="p-4">
                <CardTitle className="text-base flex justify-between items-center">
                    <span>{order.customerName}</span>
                     <Badge variant="outline" className="flex items-center gap-1.5">
                        <SourceIcon className="h-3 w-3" />
                        {order.source}
                    </Badge>
                </CardTitle>
                <CardDescription>{order.orderNumber}</CardDescription>
            </CardHeader>
            <Separator />
            <CardContent className="p-4 flex-grow">
                 <div className="space-y-3 text-sm">
                    {order.items.map(item => (
                        <div key={item.id}>
                            <div className="flex justify-between">
                                <p className="font-medium">{item.quantity}x {item.item.name}</p>
                                <p className="font-medium">{formatCurrency(item.price * item.quantity)}</p>
                            </div>
                            {item.item.type === 'bundle' && item.selectedBundleProducts && (
                                <div className='pl-3 mt-1 space-y-0.5 text-xs text-muted-foreground'>
                                    {Object.values(item.selectedBundleProducts).flatMap(category => Object.values(category)).map(({ product, quantity }) => (
                                        <p key={product.id}>{quantity}x {product.name}</p>
                                    ))}
                                </div>
                            )}
                            {item.notes && <p className="text-xs text-muted-foreground italic">Catatan: {item.notes}</p>}
                        </div>
                    ))}
                 </div>
            </CardContent>
            <Separator />
            <CardFooter className="p-4 flex flex-col items-stretch gap-2">
                <div className="flex justify-between font-bold">
                    <span>Total</span>
                    <span>{formatCurrency(order.total)}</span>
                </div>
                {nextStatus && (
                    <Button onClick={() => onStatusChange(order.id, nextStatus)}>
                        {order.status === 'Baru' && 'Terima & Siapkan'}
                        {order.status === 'Disiapkan' && 'Tandai Siap Ambil'}
                        {order.status === 'Siap Diambil' && 'Selesaikan Pesanan'}
                    </Button>
                )}
                {order.status === 'Selesai' && (
                    <div className="flex items-center justify-center text-sm text-green-600 gap-2 pt-2">
                        <CheckCircle className="h-4 w-4" />
                        <span>Pesanan Selesai</span>
                    </div>
                )}
            </CardFooter>
        </Card>
    );
};

const OrderColumn = ({ title, orders, onStatusChange }: { title: string, orders: OnlineOrder[], onStatusChange: (id: string, status: OnlineOrderStatus) => void }) => {
    return (
        <div className="flex flex-col w-[320px] flex-shrink-0 h-full">
            <h2 className="text-lg font-semibold tracking-tight px-1 pb-2">{title} ({orders.length})</h2>
            <div className="flex-1 rounded-lg bg-muted/50 p-2 overflow-hidden">
                <ScrollArea className="h-full">
                     <div className="space-y-3 pr-3">
                        {orders.length > 0 ? (
                            orders.map(order => <OrderCard key={order.id} order={order} onStatusChange={onStatusChange} />)
                        ) : (
                            <div className="flex items-center justify-center h-full text-sm text-muted-foreground p-4">
                                Tidak ada pesanan.
                            </div>
                        )}
                     </div>
                </ScrollArea>
            </div>
        </div>
    );
};

export default function OnlineOrdersPage() {
    const { onlineOrders, updateOnlineOrderStatus } = useData();

    return (
        <div className="h-full flex flex-col">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Pesanan Online</h1>
                <p className="text-muted-foreground">
                    Kelola pesanan masuk dari semua platform pengiriman Anda.
                </p>
            </div>
            <div className="flex-1 mt-4 overflow-x-auto pb-4">
                <div className="flex gap-6 h-full">
                    {statusColumns.map(col => (
                        <OrderColumn 
                            key={col.status}
                            title={col.title}
                            orders={onlineOrders
                                .filter(o => o.status === col.status)
                                .sort((a,b) => a.timestamp.getTime() - b.timestamp.getTime())
                            }
                            onStatusChange={updateOnlineOrderStatus}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}
