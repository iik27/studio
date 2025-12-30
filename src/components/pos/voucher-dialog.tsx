
'use client';

import { useMemo, useCallback } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { OrderItem, Voucher } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import { ScrollArea } from '../ui/scroll-area';
import { Badge } from '../ui/badge';
import { Ticket, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface VoucherDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  orderItems: OrderItem[];
  vouchers: Voucher[];
  appliedVoucher: Voucher | null;
  onApplyVoucher: (voucher: Voucher) => void;
  onRemoveVoucher: () => void;
}

export default function VoucherDialog({
  isOpen,
  onOpenChange,
  orderItems,
  vouchers,
  appliedVoucher,
  onApplyVoucher,
  onRemoveVoucher,
}: VoucherDialogProps) {

  const { availableVouchers, unavailableVouchers } = useMemo(() => {
    const currentSubtotal = orderItems.reduce((acc, item) => acc + item.item.price * item.quantity, 0);
    const orderItemIds = new Set(orderItems.map(item => item.item.id));

    const allActiveVouchers = vouchers.filter(v => v.isActive);
    const available: Voucher[] = [];
    const unavailable: {voucher: Voucher, reason: string}[] = [];

    allActiveVouchers.forEach(v => {
      let isAvailable = true;
      let reason = '';

      if (v.usageLimit && v.usageCount >= v.usageLimit) {
        isAvailable = false;
        reason = 'Voucher sudah habis digunakan.';
      } else if (v.minPurchase && currentSubtotal < v.minPurchase) {
        isAvailable = false;
        reason = `Minimal pembelian ${formatCurrency(v.minPurchase)}.`;
      } else {
        const now = new Date();
        const currentDay = now.getDay();
        const currentHour = now.getHours();

        if (v.validDays && v.validDays.length > 0 && !v.validDays.includes(currentDay)) {
            isAvailable = false;
            reason = 'Tidak berlaku hari ini.';
        } else if (v.validFromHour !== undefined && currentHour < v.validFromHour) {
            isAvailable = false;
            reason = `Berlaku mulai jam ${v.validFromHour}:00.`;
        } else if (v.validToHour !== undefined && currentHour >= v.validToHour) {
            isAvailable = false;
            reason = `Berlaku hingga jam ${v.validToHour}:59.`;
        } else if (v.type === 'bogo' && v.bogoBuyProductId && !orderItemIds.has(v.bogoBuyProductId)) {
            isAvailable = false;
            reason = 'Produk promo tidak ada di pesanan.';
        }
      }

      if (isAvailable) {
        available.push(v);
      } else {
        unavailable.push({ voucher: v, reason });
      }
    });

    return { availableVouchers: available, unavailableVouchers: unavailable };
  }, [vouchers, orderItems]);
  
  const handleRemove = () => {
    onRemoveVoucher();
    onOpenChange(false);
  }

  const VoucherCard = ({ voucher, isApplied, isAvailable = false, reason = '' }: { voucher: Voucher, isApplied: boolean, isAvailable?: boolean, reason?: string }) => {
    
    const getDetail = () => {
         switch (voucher.type) {
            case 'fixed':
                return `Potongan ${formatCurrency(voucher.value)}`;
            case 'percentage':
                let detail = `Diskon ${voucher.value}%`;
                if(voucher.maxDiscount) {
                    detail += ` (maks. ${formatCurrency(voucher.maxDiscount)})`
                }
                return detail;
            case 'bogo':
                return `Beli X Gratis Y`;
        }
    }

    return (
        <div className={cn(
            "p-4 rounded-lg border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 transition-all",
            isApplied ? "border-primary bg-primary/5" : "bg-background",
            !isAvailable && "bg-muted/50 opacity-70"
        )}>
            <div className="flex-grow">
                <div className="flex items-center gap-2 mb-1">
                    <Badge variant={isApplied ? "default" : "secondary"}>{voucher.code}</Badge>
                    {isApplied && <span className="text-xs font-semibold text-primary">(Digunakan)</span>}
                </div>
                <p className="font-semibold text-sm">{getDetail()}</p>
                {!isAvailable && <p className="text-xs text-destructive mt-1">{reason}</p>}
            </div>
            <Button 
                onClick={() => onApplyVoucher(voucher)} 
                disabled={!isAvailable || isApplied}
                className="w-full sm:w-auto"
            >
                Gunakan
            </Button>
        </div>
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Pilih Voucher</DialogTitle>
          <DialogDescription>Pilih voucher yang ingin Anda gunakan untuk pesanan ini.</DialogDescription>
        </DialogHeader>
        <div className="py-2">
            {appliedVoucher && (
                 <div className="mb-6 p-4 rounded-lg border-2 border-primary bg-primary/5 flex items-center justify-between gap-4">
                    <div>
                        <p className="text-sm text-muted-foreground">Voucher terpasang</p>
                        <p className="font-semibold">{appliedVoucher.code}</p>
                    </div>
                    <Button variant="ghost" size="sm" onClick={handleRemove}>
                        <XCircle className="mr-2 h-4 w-4" />
                        Lepas
                    </Button>
                </div>
            )}
            <ScrollArea className="max-h-[50vh] pr-4">
                <div className="space-y-3">
                    <h3 className="font-semibold text-sm text-muted-foreground flex items-center gap-2"><Ticket className="h-4 w-4" />Voucher Tersedia</h3>
                    {availableVouchers.length > 0 ? availableVouchers.map(v => (
                        <VoucherCard 
                            key={v.id} 
                            voucher={v} 
                            isApplied={v.id === appliedVoucher?.id}
                            isAvailable={true}
                        />
                    )) : <p className="text-sm text-center text-muted-foreground py-4">Tidak ada voucher yang tersedia.</p>}

                    {unavailableVouchers.length > 0 && (
                        <>
                           <h3 className="font-semibold text-sm text-muted-foreground pt-6">Tidak Dapat Digunakan</h3>
                           {unavailableVouchers.map(({voucher, reason}) => (
                                <VoucherCard 
                                    key={voucher.id} 
                                    voucher={voucher} 
                                    isApplied={false}
                                    isAvailable={false}
                                    reason={reason}
                                />
                            ))}
                        </>
                    )}
                </div>
            </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
}
