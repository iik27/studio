

'use client';

import { useData } from "@/context/data-context";
import { formatCurrency } from "@/lib/utils";
import { Package, Ticket } from "lucide-react";
import Image from "next/image";

export default function ReceiptPreview() {
  const { appSettings, lastQueueNumber } = useData();
  const { receipt } = appSettings;

  const fakeSale = {
    id: 'SALE-PREVIEW',
    timestamp: new Date(),
    items: [
      { id: 'item-1', item: { name: 'Contoh Produk A' }, quantity: 2, finalPrice: 25000 },
      { id: 'item-2', item: { name: 'Contoh Produk B' }, quantity: 1, finalPrice: 35000 },
    ],
    subtotal: 85000,
    discount: 10000,
    tax: 7150,
    total: 82150,
    paymentMethod: 'Cash',
    cashierName: 'Admin',
    queueNumber: lastQueueNumber + 1,
  };

  return (
    <div className="bg-white text-black font-mono text-xs w-full max-w-[300px] p-4 shadow-lg rounded-md border">
      <div className="text-center space-y-2 mb-4">
        {receipt.showLogo && (
            receipt.logoUrl ? (
                <Image src={receipt.logoUrl} alt="Logo Toko" width={48} height={48} className="mx-auto" />
            ) : (
                <Package className="mx-auto h-8 w-8" />
            )
        )}
        <h1 className="font-bold text-sm">{receipt.storeName}</h1>
        {receipt.showStoreAddress && <p className="whitespace-pre-wrap">{receipt.storeAddress}</p>}
        {receipt.headerText && <p className="pt-2 whitespace-pre-wrap">{receipt.headerText}</p>}
      </div>

       {receipt.showQueueNumber && (
        <div className="text-center border-t border-b border-dashed border-black py-2 my-2">
            <p className="text-[10px] tracking-widest">NOMOR ANTRIAN</p>
            <p className="font-bold text-4xl tracking-tighter">{fakeSale.queueNumber}</p>
        </div>
      )}


      <div className="border-t border-b border-dashed border-black py-2 my-2 space-y-1 text-[11px]">
        {receipt.showTimestamp && (
          <div className="flex justify-between">
            <span>{new Date().toLocaleDateString('id-ID')}</span>
            <span>{new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
        )}
        <div className="flex justify-between">
          <span>ID Struk: {fakeSale.id}</span>
          {receipt.showCashierName && <span>Kasir: {fakeSale.cashierName}</span>}
        </div>
      </div>

      <div className="space-y-1 py-2">
        {fakeSale.items.map(item => (
          <div key={item.id}>
            <p>{item.item.name}</p>
            <div className="flex justify-between">
              <span>{item.quantity} x {formatCurrency(item.finalPrice)}</span>
              <span>{formatCurrency(item.quantity * item.finalPrice)}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-dashed border-black pt-2 mt-2 space-y-1">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>{formatCurrency(fakeSale.subtotal)}</span>
        </div>
        <div className="flex justify-between">
          <span>Diskon</span>
          <span>-{formatCurrency(fakeSale.discount)}</span>
        </div>
        {appSettings.isTaxEnabled && (
          <div className="flex justify-between">
            <span>Pajak (11%)</span>
            <span>{formatCurrency(fakeSale.tax)}</span>
          </div>
        )}
        <div className="flex justify-between font-bold text-sm mt-2 pt-2 border-t border-black">
          <span>Total</span>
          <span>{formatCurrency(fakeSale.total)}</span>
        </div>
      </div>

      {receipt.showPaymentMethod && (
        <div className="border-t border-dashed border-black pt-2 mt-2 space-y-1">
          <div className="flex justify-between">
            <span>Metode Bayar</span>
            <span>{fakeSale.paymentMethod}</span>
          </div>
        </div>
      )}

      {receipt.footerText && (
        <div className="text-center mt-4 pt-2 border-t border-black border-dashed">
          <p className="whitespace-pre-wrap">{receipt.footerText}</p>
        </div>
      )}
    </div>
  );
}
