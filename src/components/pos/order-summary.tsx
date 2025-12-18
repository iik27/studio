"use client";

import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import type { OrderItem } from '@/lib/types';
import { Minus, Plus, Trash2, XCircle } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

interface OrderSummaryProps {
  items: OrderItem[];
  updateQuantity: (productId: string, newQuantity: number) => void;
  onClear: () => void;
  onRemoveItem: (productId: string) => void;
  onCheckout: () => void;
}

export default function OrderSummary({ items, updateQuantity, onClear, onRemoveItem, onCheckout }: OrderSummaryProps) {
  const subtotal = items.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const tax = subtotal * 0.11; // 11% PPN
  const total = subtotal + tax;

  return (
    <>
      <Card className="flex flex-col h-full shadow-lg">
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Pesanan Saat Ini</CardTitle>
          <Button variant="ghost" size="icon" onClick={onClear} disabled={items.length === 0}>
            <XCircle className="h-5 w-5 text-destructive" />
            <span className="sr-only">Kosongkan Pesanan</span>
          </Button>
        </CardHeader>
        <CardContent className="flex-1 p-0">
          <ScrollArea className="h-full max-h-64 lg:max-h-full lg:h-[calc(100vh-28rem)]">
            <div className="p-6 pt-0 space-y-4">
              {items.length === 0 ? (
                <p className="text-center text-muted-foreground pt-10">Belum ada item.</p>
              ) : (
                items.map((item) => (
                  <div key={item.product.id} className="flex items-center gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{item.product.name}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-6 w-6 shrink-0"
                          onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="w-5 text-center text-sm">{item.quantity}</span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-6 w-6 shrink-0"
                          onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <p className="w-20 text-right font-medium text-sm">
                        {formatCurrency(item.product.price * item.quantity)}
                      </p>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-7 w-7 text-muted-foreground hover:text-destructive shrink-0" 
                        onClick={() => onRemoveItem(item.product.id)}
                      >
                          <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
        </CardContent>
        {items.length > 0 && (
          <CardFooter className="flex-col !p-6 bg-secondary/30">
            <div className="w-full space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Pajak (11%)</span>
                <span>{formatCurrency(tax)}</span>
              </div>
              <Separator className="my-2" />
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>{formatCurrency(total)}</span>
              </div>
            </div>
            <Button className="w-full mt-4" size="lg" onClick={onCheckout}>
              Lanjut ke Pembayaran
            </Button>
          </CardFooter>
        )}
      </Card>
    </>
  );
}
