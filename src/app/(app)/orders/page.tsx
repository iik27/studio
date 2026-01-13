'use client';

import { useData } from "@/context/data-context";
import { OnlineOrder, OnlineOrderStatus } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { formatCurrency } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Grab, Globe, Utensils, CheckCircle, XCircle, Ban, Bell, Clock, Info, User } from "lucide-react";
import React, { useState, useRef, useEffect } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { useToast } from "@/hooks/use-toast";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { differenceInMinutes, formatDistanceToNow } from "date-fns";
import { id as localeID } from "date-fns/locale";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

const statusColumns: { status: OnlineOrderStatus, title: string }[] = [
    { status: 'Baru', title: 'Pesanan Baru' },
    { status: 'Disiapkan', title: 'Sedang Disiapkan' },
    { status: 'Siap Diambil', title: 'Siap Diambil' },
    { status: 'Selesai', title: 'Selesai' },
    { status: 'Dibatalkan', title: 'Dibatalkan' },
];

const sourceIcons: { [key: string]: React.ElementType } = {
    GoFood: Utensils,
    GrabFood: Grab,
    Web: Globe,
};

const CancelOrderDialog = ({ order, isOpen, onOpenChange, onConfirm }: { order: OnlineOrder, isOpen: boolean, onOpenChange: (open: boolean) => void, onConfirm: (reason: string) => void }) => {
    const [reason, setReason] = useState('');

    return (
        <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Batalkan Pesanan #{order.orderNumber}?</AlertDialogTitle>
                    <AlertDialogDescription>
                       Tindakan ini akan menandai pesanan sebagai dibatalkan. Jika stok sudah dikurangi, stok akan dikembalikan secara otomatis.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <div className="py-4 space-y-2">
                    <Label htmlFor="cancel-reason">Alasan Pembatalan</Label>
                    <Input 
                        id="cancel-reason" 
                        placeholder="cth. Permintaan pelanggan, item habis"
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                    />
                </div>
                <AlertDialogFooter>
                    <AlertDialogCancel>Tutup</AlertDialogCancel>
                    <AlertDialogAction onClick={() => onConfirm(reason)} disabled={!reason}>
                        Konfirmasi Pembatalan
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
};

const OrderCard = ({ order, onStatusChange }: { order: OnlineOrder, onStatusChange: (id: string, status: OnlineOrderStatus) => void }) => {
    const { cancelOnlineOrder } = useData();
    const { toast } = useToast();
    const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
    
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
    
    const handleCancelConfirm = (reason: string) => {
        const success = cancelOnlineOrder(order.id, reason);
        if (success) {
            toast({
                title: 'Pesanan Dibatalkan',
                description: `Pesanan ${order.orderNumber} telah dibatalkan.`,
            });
        } else {
             toast({
                variant: 'destructive',
                title: 'Gagal Membatalkan',
                description: `Pesanan ini tidak dapat dibatalkan.`,
            });
        }
        setIsCancelDialogOpen(false);
    };

    const getFinishTimeInfo = () => {
        if (!order.estimatedFinishTime || order.status === 'Selesai' || order.status === 'Dibatalkan') return null;

        const now = new Date();
        const diff = differenceInMinutes(order.estimatedFinishTime, now);

        if (diff < 0) {
            return {
                text: `Terlambat ${formatDistanceToNow(order.estimatedFinishTime, { locale: localeID })}`,
                color: 'text-destructive'
            }
        }
        if (diff < 5) {
             return {
                text: `Selesai dlm ${diff + 1} mnt`,
                color: 'text-amber-600'
            }
        }
        return {
            text: `Selesai dlm ${diff + 1} mnt`,
            color: 'text-muted-foreground'
        }
    };
    
    const finishTimeInfo = getFinishTimeInfo();

    return (
        <>
            <Card className="flex flex-col flex-shrink-0 w-full">
                <CardHeader className="p-3">
                    <div className="flex justify-between items-start gap-2">
                        <div className="flex-grow min-w-0">
                            <CardTitle className="text-base truncate">{order.customerName}</CardTitle>
                            <CardDescription>{order.orderNumber}</CardDescription>
                        </div>
                         <Badge variant="outline" className="flex items-center gap-1.5 flex-shrink-0">
                            <SourceIcon className="h-3 w-3" />
                            {order.source}
                        </Badge>
                    </div>
                     {finishTimeInfo && (
                        <div className={cn('flex items-center gap-1.5 text-xs font-medium pt-1.5', finishTimeInfo.color)}>
                            <Clock className="h-3.5 w-3.5" />
                            <span>{finishTimeInfo.text}</span>
                        </div>
                    )}
                </CardHeader>
                <Separator />
                <CardContent className="p-3 flex-grow min-h-0">
                    <ScrollArea className="h-28">
                        <div className="space-y-2 text-sm pr-3">
                            {order.items.map(item => (
                                <div key={item.id}>
                                    <div className="flex justify-between">
                                        <p className="font-medium">{item.quantity}x {item.item.name}</p>
                                        <p className="font-medium">{formatCurrency(item.finalPrice * item.quantity)}</p>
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
                    </ScrollArea>
                </CardContent>
                <Separator />
                <CardFooter className="p-3 flex flex-col items-stretch gap-2">
                    <div className="flex justify-between font-bold">
                        <span>Total</span>
                        <span>{formatCurrency(order.total)}</span>
                    </div>
                    {nextStatus && (
                        <div className="flex items-center gap-2">
                            <Button size="sm" className="flex-grow h-9" onClick={() => onStatusChange(order.id, nextStatus)}>
                                {order.status === 'Baru' && 'Terima & Siapkan'}
                                {order.status === 'Disiapkan' && 'Siap Diambil'}
                                {order.status === 'Siap Diambil' && 'Selesaikan'}
                            </Button>
                             {(order.status === 'Baru' || order.status === 'Disiapkan') && (
                                <Button variant="destructive" size="icon" className="h-9 w-9" onClick={() => setIsCancelDialogOpen(true)}>
                                    <XCircle className="h-4 w-4" />
                                </Button>
                             )}
                        </div>
                    )}
                    {order.status === 'Selesai' && (
                        <div className="flex items-center justify-center text-sm text-green-600 gap-2 pt-1">
                            <CheckCircle className="h-4 w-4" />
                            <span>Pesanan Selesai</span>
                        </div>
                    )}
                    {order.status === 'Dibatalkan' && (
                         <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <div className="flex items-center justify-center text-sm text-destructive gap-2 pt-1">
                                        <Ban className="h-4 w-4" />
                                        <span>Dibatalkan</span>
                                    </div>
                                </TooltipTrigger>
                                {order.cancellationReason && (
                                    <TooltipContent>
                                        <p>Alasan: {order.cancellationReason}</p>
                                    </TooltipContent>
                                )}
                            </Tooltip>
                         </TooltipProvider>
                    )}
                </CardFooter>
            </Card>
             <CancelOrderDialog 
                order={order} 
                isOpen={isCancelDialogOpen} 
                onOpenChange={setIsCancelDialogOpen}
                onConfirm={handleCancelConfirm}
            />
        </>
    );
};

const OrderColumn = ({ title, orders, onStatusChange }: { title: string, orders: OnlineOrder[], onStatusChange: (id: string, status: OnlineOrderStatus) => void }) => {
    return (
        <div className="flex flex-col">
            <h2 className="text-lg font-semibold tracking-tight px-1 pb-2">{title} ({orders.length})</h2>
            <div className="flex-1 rounded-lg bg-muted/50 p-2">
                <ScrollArea className="h-[calc(100vh-16rem)]">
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
    const { onlineOrders, addOnlineOrder, updateOnlineOrderStatus } = useData();
    const { toast } = useToast();
    const audioRef = useRef<HTMLAudioElement>(null);
    const [previousOrderCount, setPreviousOrderCount] = useState(onlineOrders.filter(o => o.status === 'Baru').length);

    // Simulate new order for notification testing
    // useEffect(() => {
    //     const interval = setInterval(() => {
    //         const sources: OnlineOrder['source'][] = ['GoFood', 'GrabFood', 'Web'];
    //         const newOrder: Omit<OnlineOrder, 'id'> = {
    //             orderNumber: `GF-${Math.floor(Math.random() * 90000) + 10000}`,
    //             customerName: 'Pelanggan Baru',
    //             source: sources[Math.floor(Math.random() * sources.length)],
    //             status: 'Baru',
    //             items: [{ id: 'item-new', item: { id: 'prod-1', name: 'Espresso', category: 'Kopi', price: 25000, stock: 100, image: '', type: 'product' }, quantity: 1, finalPrice: 25000 }],
    //             total: 25000,
    //             timestamp: new Date(),
    //             estimatedFinishTime: new Date(Date.now() + 15 * 60 * 1000)
    //         };
    //         // This would be triggered by a webhook in a real app
    //         addOnlineOrder(newOrder); 
    //     }, 30000); // Add a new order every 30 seconds for testing
    //     return () => clearInterval(interval);
    // }, [addOnlineOrder]);
    
    // Effect to detect and notify about new orders
    useEffect(() => {
        const newOrdersCount = onlineOrders.filter(o => o.status === 'Baru').length;

        if (newOrdersCount > previousOrderCount) {
            const latestOrder = onlineOrders.sort((a,b) => b.timestamp.getTime() - a.timestamp.getTime()).find(o => o.status === 'Baru');
            if (latestOrder) {
                // Play sound
                audioRef.current?.play().catch(error => console.error("Audio play failed:", error));
                
                // Show toast
                toast({
                    title: (
                        <div className="flex items-center gap-2 font-bold">
                            <Bell className="h-5 w-5 text-primary" />
                            Pesanan Online Baru!
                        </div>
                    ),
                    description: (
                        <div className="space-y-1 pt-1">
                           <p className="flex items-center gap-2"><User className="h-4 w-4" /> {latestOrder.customerName}</p>
                           <p className="flex items-center gap-2"><Info className="h-4 w-4" /> {latestOrder.items.length} item dari {latestOrder.source}</p>
                        </div>
                    ),
                    duration: 10000,
                });
            }
        }
        setPreviousOrderCount(newOrdersCount);
    }, [onlineOrders, previousOrderCount, toast]);
    
    const getOrdersByStatus = (status: OnlineOrderStatus) => {
        return onlineOrders
            .filter(o => o.status === status)
            .sort((a,b) => b.timestamp.getTime() - a.timestamp.getTime())
    }

    return (
        <div className="flex flex-col h-full">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Pesanan Online</h1>
                <p className="text-muted-foreground">
                    Kelola pesanan masuk dari semua platform pengiriman Anda.
                </p>
            </div>
            <div className="mt-4 flex-1 min-h-0 @container">
                {/* Kanban View for larger screens */}
                <div className="hidden @lg:grid @lg:grid-cols-2 @2xl:grid-cols-3 @4xl:grid-cols-4 @6xl:grid-cols-5 gap-4 h-full">
                    {statusColumns.map(col => (
                        <OrderColumn 
                            key={col.status}
                            title={col.title}
                            orders={getOrdersByStatus(col.status)}
                            onStatusChange={updateOnlineOrderStatus}
                        />
                    ))}
                </div>
                {/* Tabs View for smaller screens */}
                <div className="block @lg:hidden">
                    <Tabs defaultValue={statusColumns[0].status}>
                        <TabsList className="grid w-full grid-cols-3">
                           {statusColumns.slice(0,3).map(col => (
                                <TabsTrigger key={col.status} value={col.status} className="text-xs">
                                    {col.title} ({getOrdersByStatus(col.status).length})
                                </TabsTrigger>
                           ))}
                        </TabsList>
                        {statusColumns.slice(0,3).map(col => (
                            <TabsContent key={col.status} value={col.status}>
                                <div className="space-y-3 mt-4">
                                {getOrdersByStatus(col.status).length > 0 ? (
                                    getOrdersByStatus(col.status).map(order => <OrderCard key={order.id} order={order} onStatusChange={updateOnlineOrderStatus} />)
                                ) : (
                                    <div className="flex items-center justify-center h-48 text-sm text-muted-foreground">
                                        Tidak ada pesanan.
                                    </div>
                                )}
                                </div>
                            </TabsContent>
                        ))}
                    </Tabs>
                </div>
            </div>
            <audio ref={audioRef} src="/notification.mp3" preload="auto" />
        </div>
    );
}
