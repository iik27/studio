
"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Printer } from "lucide-react";
import { Sale } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { Separator } from "../ui/separator";
import { useData } from "@/context/data-context";

interface PaymentSuccessDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  sale: Sale;
  onReprint: () => void;
}

export default function PaymentSuccessDialog({
  isOpen,
  onOpenChange,
  sale,
  onReprint,
}: PaymentSuccessDialogProps) {
    const [showCheck, setShowCheck] = useState(false);
    const { appSettings } = useData();

    useEffect(() => {
        if(isOpen) {
            setShowCheck(false);
            const timer = setTimeout(() => {
                setShowCheck(true);
                if (appSettings.autoPrintReceipt) {
                    onReprint();
                }
            }, 100);
            return () => clearTimeout(timer);
        }
    }, [isOpen, appSettings.autoPrintReceipt, onReprint]);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader className="items-center">
            <div className="relative w-24 h-24">
                {showCheck && (
                    <svg className="w-full h-full" viewBox="0 0 52 52">
                        <circle className="stroke-primary stroke-2 fill-none" cx="26" cy="26" r="25" />
                        <path className="stroke-primary stroke-[3] fill-none" style={{ strokeDasharray: 48, strokeDashoffset: showCheck ? 0 : 48, transition: 'stroke-dashoffset 0.35s' }} d="M14 27l5.293 5.293L38 16" />
                    </svg>
                )}
            </div>
          <DialogTitle className="text-2xl pt-2">Pembayaran Berhasil</DialogTitle>
        </DialogHeader>
        <div className="py-4 text-center text-sm space-y-4">
            {appSettings.receipt.showQueueNumber && (
                 <div className="space-y-1">
                    <p className="text-muted-foreground">Nomor Antrian</p>
                    <p className="text-5xl font-bold tracking-tighter">{sale.queueNumber}</p>
                </div>
            )}
          <div className="bg-secondary/50 rounded-lg p-4 space-y-2">
             <div className="flex justify-between">
                <span className="text-muted-foreground">Total Belanja</span>
                <span className="font-medium">{formatCurrency(sale.total)}</span>
              </div>
              {sale.paymentMethod === 'Cash' && sale.paidAmount && (
                <>
                 <div className="flex justify-between">
                    <span className="text-muted-foreground">Tunai</span>
                    <span className="font-medium">{formatCurrency(sale.paidAmount)}</span>
                </div>
                <div className="flex justify-between">
                    <span className="text-muted-foreground">Kembali</span>
                    <span className="font-medium">{formatCurrency(sale.change ?? 0)}</span>
                </div>
                </>
              )}
          </div>
          <Separator />
          <p className="text-muted-foreground">
            Transaksi telah berhasil diproses.
          </p>
        </div>
        <DialogFooter className="sm:justify-center gap-2">
          <Button variant="outline" onClick={onReprint}>
            <Printer className="mr-2" />
            Cetak Struk
          </Button>
          <Button onClick={() => onOpenChange(false)}>
            Selesai
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
