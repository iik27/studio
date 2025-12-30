
'use client';

import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import type { OrderItem, Voucher } from '@/lib/types';
import { Minus, Plus, Trash2, XCircle, Tag, MessageSquarePlus, Gift, Ticket } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';
import React from 'react';

interface OrderSummaryProps {
  items: OrderItem[];
  updateQuantity: (orderItemId: string, newQuantity: number) => void;
  onClear: () => void;
  onRemoveItem: (orderItemId: string) => void;
  onCheckout: () => void;
  onEditNotes: (orderItem: OrderItem) => void;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  isTaxEnabled: boolean;
  appliedVoucher: Voucher | null;
  onRemoveVoucher: () => void;
  onVoucherClick: () => void;
}

export default function OrderSummary({ 
    items,
    updateQuantity, 
    onClear, 
    onRemoveItem, 
    onCheckout,
    onEditNotes,
    subtotal,
    tax,
    discount,
    total,
    isTaxEnabled,
    appliedVoucher,
    onRemoveVoucher,
    onVoucherClick
}: OrderSummaryProps) {

  const regularItems = items.filter(item => !item.isFreebie);
  const freeItems = items.filter(item => item.isFreebie);

  return (
    <Card className="flex flex-col h-full shadow-lg">
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle>Pesanan Saat Ini</CardTitle>
        <Button variant="ghost" size="icon" onClick={onClear} disabled={items.length === 0}>
          <XCircle className="h-5 w-5 text-destructive" />
          <span className="sr-only">Kosongkan Pesanan</span>
        </Button>
      </CardHeader>
      
      <ScrollArea className="flex-1" orientation="vertical">
        <CardContent className="p-6 pt-0">
          {items.length === 0 ? (
            <div className="flex items-center justify-center h-full min-h-[100px]">
              <p className="text-center text-muted-foreground">Belum ada item.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {regularItems.map((orderItem) => {
                if (!orderItem.item) {
                  console.error("Order item is missing 'item' property:", orderItem);
                  return null; // Safeguard against broken data
                }

                const relatedFreebies = appliedVoucher?.type === 'bogo' 
                  ? freeItems.filter(freeItem => 
                      freeItem.triggeredByVoucherId === appliedVoucher.id && 
                      appliedVoucher.bogoBuyProductId === orderItem.item.id
                    ) 
                  : [];

                return (
                  <React.Fragment key={orderItem.id}>
                    <div>
                      <div className="flex items-start gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{orderItem.item.name}</p>
                          {orderItem.notes && (
                            <p className="text-xs text-muted-foreground italic truncate">
                              Catatan: {orderItem.notes}
                            </p>
                          )}
                          {orderItem.item.type === 'bundle' && orderItem.selectedBundleProducts && (
                              <div className='pl-2 mt-1 space-y-0.5 text-xs text-muted-foreground'>
                                 {Object.values(orderItem.selectedBundleProducts).flatMap(category => Object.values(category)).map(({ product, quantity }) => (
                                      <p key={product.id}>{quantity}x {product.name}</p>
                                  ))}
                              </div>
                          )}
                          <div className="flex items-center gap-2 mt-2">
                              <Button
                                  variant="outline"
                                  size="icon"
                                  className="h-6 w-6 shrink-0"
                                  onClick={() => updateQuantity(orderItem.id, orderItem.quantity - 1)}
                              >
                                  <Minus className="h-3 w-3" />
                              </Button>
                              <span className="w-5 text-center text-sm">{orderItem.quantity}</span>
                              <Button
                                  variant="outline"
                                  size="icon"
                                  className="h-6 w-6 shrink-0"
                                  onClick={() => updateQuantity(orderItem.id, orderItem.quantity + 1)}
                              >
                                  <Plus className="h-3 w-3" />
                              </Button>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <div className="w-24 text-right shrink-0">
                            <p className="font-medium text-sm">
                              {formatCurrency(orderItem.finalPrice * orderItem.quantity)}
                            </p>
                             {orderItem.finalPrice < orderItem.item.price && (
                                <p className="text-xs text-muted-foreground line-through">
                                  {formatCurrency(orderItem.item.price * orderItem.quantity)}
                                </p>
                            )}
                          </div>
                          <TooltipProvider>
                              <Tooltip>
                                  <TooltipTrigger asChild>
                                  <Button 
                                      variant="ghost" 
                                      size="icon" 
                                      className="h-7 w-7 text-muted-foreground shrink-0" 
                                      onClick={() => onEditNotes(orderItem)}
                                  >
                                      <MessageSquarePlus className="h-4 w-4" />
                                  </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                  <p>Tambah/Ubah Catatan</p>
                                  </TooltipContent>
                              </Tooltip>
                              <Tooltip>
                                  <TooltipTrigger asChild>
                                  <Button 
                                      variant="ghost" 
                                      size="icon" 
                                      className="h-7 w-7 text-muted-foreground hover:text-destructive shrink-0" 
                                      onClick={() => onRemoveItem(orderItem.id)}
                                  >
                                      <Trash2 className="h-4 w-4" />
                                  </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                  <p>Hapus Item</p>
                                  </TooltipContent>
                              </Tooltip>
                          </TooltipProvider>
                        </div>
                      </div>
                    </div>

                    {relatedFreebies.map(freeItem => (
                       <div key={freeItem.id} className="flex items-center gap-2 text-sm text-green-700 dark:text-green-400 bg-green-500/10 p-2 rounded-md border border-dashed border-green-500/30 pl-3 ml-4 mt-2">
                          <Gift className="h-4 w-4" />
                          <span className='font-medium'>{freeItem.quantity}x {freeItem.item.name} (Gratis)</span>
                      </div>
                    ))}
                  </React.Fragment>
                );
              })}
            </div>
          )}
        </CardContent>
      </ScrollArea>

      {items.length > 0 && (
        <CardFooter className="flex-col !p-6 bg-secondary/30 border-t mt-auto">
          <div className="w-full space-y-4">
              <div className="space-y-2">
                  {appliedVoucher ? (
                       <div className="flex justify-between items-center bg-primary/10 p-2 rounded-md">
                          <div className="flex items-center gap-2">
                              <Tag className="h-4 w-4 text-primary" />
                              <span className="text-sm font-semibold text-primary">{appliedVoucher.code}</span>
                          </div>
                          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={onRemoveVoucher}>
                              <XCircle className="h-4 w-4 text-primary/70" />
                          </Button>
                      </div>
                  ) : (
                    <Button variant="outline" className="w-full justify-start" onClick={onVoucherClick}>
                        <Ticket className="mr-2 h-4 w-4" />
                        Gunakan Voucher
                    </Button>
                  )}
              </div>
              <div className="w-full space-y-2 text-sm">
                  <div className="flex justify-between">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span>{formatCurrency(subtotal)}</span>
                  </div>
                  {discount > 0 && (
                      <div className="flex justify-between text-primary">
                          <span className="text-muted-foreground">Diskon</span>
                          <span>-{formatCurrency(discount)}</span>
                      </div>
                  )}
                  {isTaxEnabled && tax > 0 && (
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Pajak (11%)</span>
                        <span>{formatCurrency(tax)}</span>
                    </div>
                  )}
                  <Separator className="my-2" />
                  <div className="flex justify-between font-bold text-lg">
                      <span>Total</span>
                      <span>{formatCurrency(total)}</span>
                  </div>
              </div>
          </div>
          <Button className="w-full mt-4" size="lg" onClick={onCheckout} disabled={items.length === 0}>
            Lanjut ke Pembayaran
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
