"use client";

import { useState } from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import type { OrderItem } from '@/lib/types';
import { Minus, Plus, Trash2, XCircle } from 'lucide-react';
import PaymentDialog from './payment-dialog';

interface OrderSummaryProps {
  items: OrderItem[];
  updateQuantity: (productId: string, newQuantity: number) => void;
  onClear: () => void;
  onRemoveItem: (productId: string) => void;
}

export default function OrderSummary({ items, updateQuantity, onClear, onRemoveItem }: OrderSummaryProps) {
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);

  const subtotal = items.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const tax = subtotal * 0.1; // 10% tax
  const total = subtotal + tax;

  const handlePayment = () => {
    // Here you would process the payment.
    // For now, we just log and clear.
    console.log("Processing payment for:", total.toFixed(2));
    setIsPaymentDialogOpen(false);
    onClear();
  }

  return (
    <>
      <Card className="flex flex-col h-full shadow-lg">
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Current Order</CardTitle>
          <Button variant="ghost" size="icon" onClick={onClear} disabled={items.length === 0}>
            <XCircle className="h-5 w-5 text-destructive" />
          </Button>
        </CardHeader>
        <CardContent className="flex-1 p-0">
          <ScrollArea className="h-[calc(100vh-28rem)]">
            <div className="p-6 pt-0 space-y-4">
              {items.length === 0 ? (
                <p className="text-center text-muted-foreground pt-10">No items in order.</p>
              ) : (
                items.map((item) => (
                  <div key={item.product.id} className="flex items-center gap-4">
                    <div className="flex-1">
                      <p className="font-medium">{item.product.name}</p>
                      <p className="text-sm text-muted-foreground">${item.product.price.toFixed(2)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                      <span className="w-6 text-center">{item.quantity}</span>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    <p className="w-16 text-right font-medium">${(item.product.price * item.quantity).toFixed(2)}</p>
                     <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={() => onRemoveItem(item.product.id)}>
                        <Trash2 className="h-4 w-4" />
                     </Button>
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
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tax (10%)</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <Separator className="my-2" />
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>
            <Button className="w-full mt-4" size="lg" onClick={() => setIsPaymentDialogOpen(true)}>
              Proceed to Payment
            </Button>
          </CardFooter>
        )}
      </Card>
      <PaymentDialog 
        isOpen={isPaymentDialogOpen}
        onOpenChange={setIsPaymentDialogOpen}
        totalAmount={total}
        onConfirmPayment={handlePayment}
      />
    </>
  );
}
