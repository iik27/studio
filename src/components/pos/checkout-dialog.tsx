

"use client";

import { useState, useMemo, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Coins, CreditCard, Scan, Smartphone, Tag } from "lucide-react";
import { OrderItem, Voucher } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { ScrollArea } from "../ui/scroll-area";
import { Separator } from "../ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "../ui/badge";
import { useData } from "@/context/data-context";

interface CheckoutDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  isTaxEnabled: boolean;
  onConfirmPayment: (paymentMethod: 'Cash' | 'Credit Card' | 'E-Wallet' | 'QRIS', paidAmount: number) => void;
  appliedVoucher: Voucher | null;
}

type PaymentMethod = 'Cash' | 'Credit Card' | 'E-Wallet' | 'QRIS';

const allPaymentMethods: { id: PaymentMethod; label: string; icon: React.ElementType; key: keyof AppSettings['paymentMethods'] }[] = [
    { id: 'Cash', label: 'Tunai', icon: Coins, key: 'cash' },
    { id: 'Credit Card', label: 'Kartu Kredit', icon: CreditCard, key: 'creditCard' },
    { id: 'E-Wallet', label: 'E-Wallet', icon: Smartphone, key: 'ewallet' },
    { id: 'QRIS', label: 'QRIS', icon: Scan, key: 'qris' },
];

export default function CheckoutDialog({
  isOpen,
  onOpenChange,
  items,
  subtotal,
  tax,
  discount,
  total,
  isTaxEnabled,
  onConfirmPayment,
  appliedVoucher
}: CheckoutDialogProps) {
  const { appSettings } = useData();
  const [step, setStep] = useState<"checkout" | "payment">("checkout");
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod>("Cash");
  const [cashAmount, setCashAmount] = useState<string>("");
  const { toast } = useToast();

  const enabledPaymentMethods = useMemo(() => 
    allPaymentMethods.filter(method => appSettings.paymentMethods[method.key]), 
  [appSettings.paymentMethods]);

  // Set default payment method to the first enabled one only if the current selection is no longer valid
  useEffect(() => {
    if (isOpen && enabledPaymentMethods.length > 0) {
        const isSelectedMethodEnabled = enabledPaymentMethods.some(m => m.id === selectedPaymentMethod);
        if (!isSelectedMethodEnabled) {
            setSelectedPaymentMethod(enabledPaymentMethods[0].id);
        }
    }
  }, [isOpen, enabledPaymentMethods, selectedPaymentMethod]);
  
  const suggestedAmounts = [
    total,
    Math.ceil(total / 5000) * 5000,
    Math.ceil(total / 10000) * 10000,
    Math.ceil(total / 50000) * 50000,
    100000,
  ].filter((v, i, a) => a.indexOf(v) === i && v >= total); // unique values >= total

  const handleNext = () => {
    setStep("payment");
  };

  const handleConfirm = () => {
    const paidAmount = selectedPaymentMethod === 'Cash' ? parseFloat(cashAmount.replace(/[^0-9]/g, '')) || 0 : total;
    if (selectedPaymentMethod === 'Cash' && paidAmount < total) {
      toast({
        variant: "destructive",
        title: "Uang Tunai Kurang",
        description: "Jumlah uang tunai tidak mencukupi untuk pembayaran.",
      });
      return;
    }
    onConfirmPayment(selectedPaymentMethod, paidAmount);
    resetState();
  };
  
  const resetState = () => {
    setStep("checkout");
    setCashAmount("");
    if (enabledPaymentMethods.length > 0) {
      setSelectedPaymentMethod(enabledPaymentMethods[0].id);
    }
  };

  const handleClose = (open: boolean) => {
    if (!open) {
      // Don't reset state here, only on successful payment or explicit cancel action
    }
    onOpenChange(open);
  }
  
  const handleCashAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const numericValue = e.target.value.replace(/[^0-9]/g, '');
    setCashAmount(numericValue);
  };
  
  const setCashAmountFromSuggestion = (amount: number) => {
    setCashAmount(String(amount));
  };
  
  const formattedCashAmount = useMemo(() => {
    if (!cashAmount) return '';
    return new Intl.NumberFormat('id-ID').format(Number(cashAmount));
  }, [cashAmount]);

  const changeAmount = useMemo(() => {
    if (selectedPaymentMethod !== 'Cash' || !cashAmount) return 0;
    const paid = parseFloat(cashAmount.replace(/[^0-9]/g, ''));
    if (paid >= total) {
        return paid - total;
    }
    return 0;
  }, [cashAmount, total, selectedPaymentMethod]);
  
  const handleCancelAndReset = () => {
    resetState();
    onOpenChange(false);
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-xl">
        {step === "checkout" && (
          <>
            <DialogHeader>
              <DialogTitle>Konfirmasi Pesanan</DialogTitle>
              <DialogDescription>Periksa kembali pesanan Anda sebelum melanjutkan ke pembayaran.</DialogDescription>
            </DialogHeader>
            <div className="py-4 space-y-4">
                <ScrollArea className="h-48">
                    <div className="space-y-3 pr-4">
                        {items.map(orderItem => {
                           if (!orderItem.item) return null;
                           const isBogoApplied = appliedVoucher?.type === 'bogo' && appliedVoucher?.bogoGetProductId === orderItem.item.id && orderItem.finalPrice < orderItem.item.price;
                           return (
                            <div key={orderItem.id} className="flex justify-between items-start text-sm">
                                <div>
                                    <p>{orderItem.quantity}x {orderItem.item.name}</p>
                                    {orderItem.isFreebie && <Badge variant="secondary" className="text-green-600">Gratis</Badge>}
                                    {isBogoApplied && (
                                      <p className="text-xs text-green-600">Promo BOGO diterapkan</p>
                                    )}
                                    {orderItem.notes && (
                                      <p className="text-xs text-muted-foreground italic">Catatan: {orderItem.notes}</p>
                                    )}
                                     {orderItem.item.type === 'bundle' && orderItem.selectedBundleProducts && (
                                        <div className='pl-3 mt-1 space-y-0.5 text-xs text-muted-foreground'>
                                           {Object.values(orderItem.selectedBundleProducts).flatMap(category => Object.values(category)).map(({ product, quantity }) => (
                                                <p key={product.id}>{quantity}x {product.name}</p>
                                            ))}
                                        </div>
                                    )}
                                </div>
                                <div className="text-right">
                                  <p className="font-medium">{formatCurrency(orderItem.finalPrice * orderItem.quantity)}</p>
                                  {(isBogoApplied || (orderItem.finalPrice < orderItem.item.price)) && !orderItem.isFreebie && (
                                      <p className="text-xs text-muted-foreground line-through">{formatCurrency(orderItem.item.price * orderItem.quantity)}</p>
                                  )}
                                </div>
                            </div>
                           )
                        })}
                    </div>
                </ScrollArea>
                <Separator />
                <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Subtotal</span>
                        <span>{formatCurrency(subtotal)}</span>
                    </div>
                    {discount > 0 && (
                        <div className="flex justify-between text-primary font-medium">
                            <div className="flex items-center gap-1.5">
                                <Tag className="h-4 w-4" />
                                <span>Diskon {appliedVoucher?.code ? `(${appliedVoucher.code})` : ''}</span>
                            </div>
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
                    <div className="flex justify-between font-bold text-base">
                        <span>Total</span>
                        <span>{formatCurrency(total)}</span>
                    </div>
                </div>
            </div>
            <DialogFooter className="flex-col-reverse sm:flex-row sm:justify-end gap-2">
              <Button variant="outline" onClick={handleCancelAndReset}>Batal</Button>
              <Button onClick={handleNext}>Lanjut</Button>
            </DialogFooter>
          </>
        )}
        {step === "payment" && (
          <>
            <DialogHeader>
              <DialogTitle>Selesaikan Pembayaran</DialogTitle>
              <DialogDescription>Pilih metode pembayaran untuk menyelesaikan transaksi.</DialogDescription>
            </DialogHeader>
            <div className="py-4">
                <div className="flex items-baseline justify-center mb-6">
                    <span className="text-lg sm:text-2xl text-muted-foreground mr-1">Total:</span>
                    <span className="text-3xl sm:text-4xl font-bold tracking-tight text-primary">{formatCurrency(total)}</span>
                </div>
                
                {enabledPaymentMethods.length > 0 ? (
                    <RadioGroup value={selectedPaymentMethod} onValueChange={(v) => setSelectedPaymentMethod(v as PaymentMethod)} className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                        {enabledPaymentMethods.map(method => (
                            <div key={method.id}>
                                <RadioGroupItem value={method.id} id={method.id} className="peer sr-only" />
                                <Label
                                    htmlFor={method.id}
                                    className="flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-2 sm:p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                                >
                                    <method.icon className="mb-2 h-6 w-6" />
                                    <span className="text-xs sm:text-sm text-center">{method.label}</span>
                                </Label>
                            </div>
                        ))}
                    </RadioGroup>
                ) : (
                    <div className="text-center text-muted-foreground border-2 border-dashed rounded-lg p-8">
                        Tidak ada metode pembayaran yang aktif. Aktifkan di Pengaturan.
                    </div>
                )}

                {selectedPaymentMethod === 'Cash' && (
                    <div className="space-y-4">
                        <div className="space-y-3">
                            <Label htmlFor="cash-amount">Jumlah Uang</Label>
                             <div className="relative">
                                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-muted-foreground">Rp</span>
                                <Input
                                    id="cash-amount"
                                    placeholder="0"
                                    value={formattedCashAmount}
                                    onChange={handleCashAmountChange}
                                    type="text"
                                    inputMode="numeric"
                                    autoComplete="off"
                                    className="pl-9 text-right"
                                />
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {suggestedAmounts.map(amount => (
                                    <Button key={amount} variant="outline" size="sm" onClick={() => setCashAmountFromSuggestion(amount)}>
                                        {formatCurrency(amount)}
                                    </Button>
                                ))}
                            </div>
                        </div>
                        {changeAmount > 0 && (
                            <div className="flex justify-between items-center bg-secondary/50 rounded-lg p-3">
                                <Label className="text-base">Kembalian</Label>
                                <span className="text-lg font-bold text-primary">{formatCurrency(changeAmount)}</span>
                            </div>
                        )}
                    </div>
                )}
                 {(selectedPaymentMethod === 'E-Wallet' || selectedPaymentMethod === 'QRIS') && (
                    <div className="flex flex-col items-center justify-center space-y-4 p-4 border-2 border-dashed rounded-lg">
                        <p className="text-muted-foreground">Pindai untuk membayar</p>
                        <Scan className="w-32 h-32 text-primary"/>
                    </div>
                )}
            </div>
            <DialogFooter className="flex-col-reverse sm:flex-row sm:justify-end gap-2">
                <Button variant="outline" onClick={() => setStep("checkout")}>Kembali</Button>
                <Button onClick={handleConfirm} disabled={enabledPaymentMethods.length === 0}>Konfirmasi Pembayaran</Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

