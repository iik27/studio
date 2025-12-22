

"use client";

import { useState, useEffect, useMemo, useCallback } from 'react';
import type { OrderItem, Product, Sale, Voucher, ProductBundle } from '@/lib/types';
import ProductGrid from '@/components/pos/product-grid';
import OrderSummary from '@/components/pos/order-summary';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import CheckoutDialog from '@/components/pos/checkout-dialog';
import PaymentSuccessDialog from '@/components/pos/payment-success-dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatCurrency } from '@/lib/utils';
import ConfigureBundleDialog from '@/components/pos/configure-bundle-dialog';
import { useData } from '@/context/data-context';
import AddNoteDialog from '@/components/pos/add-note-dialog';

export default function POSPage() {
  const { 
    products, 
    bundles, 
    vouchers,
    addSale,
    appSettings,
    toggleFavorite
  } = useData();

  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();

  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [lastCompletedSale, setLastCompletedSale] = useState<Sale | null>(null);
  const [isSuccessOpen, setIsSuccessOpen] = useState(false);

  const [voucherCode, setVoucherCode] = useState('');
  const [appliedVoucher, setAppliedVoucher] = useState<Voucher | null>(null);
  const [discount, setDiscount] = useState(0);

  const allDisplayItems = useMemo(() => {
    const productItems = products.map(p => ({ ...p, type: 'product' as const }));
    const bundleItems = bundles.map(b => ({ ...b, type: 'bundle' as const }));
    const sortedItems = [...productItems, ...bundleItems].sort((a, b) => {
        const favA = a.isFavorite ? 1 : 0;
        const favB = b.isFavorite ? 1 : 0;
        if (favB !== favA) return favB - favA;
        return a.name.localeCompare(b.name);
    });
    return sortedItems;
}, [products, bundles]);

  const categories = useMemo(() => {
    const productCategories = new Set(products.map(p => p.category));
    return ['Semua', ...Array.from(productCategories), 'Paket'];
  }, [products]);
  const [activeCategory, setActiveCategory] = useState(categories[0]);
  
  const [configuringBundle, setConfiguringBundle] = useState<ProductBundle | null>(null);

  const [editingNotesFor, setEditingNotesFor] = useState<OrderItem | null>(null);

  useEffect(() => {
    if (lastCompletedSale) {
      setIsSuccessOpen(true);
    }
  }, [lastCompletedSale]);

  const subtotal = useMemo(() => {
    return orderItems.reduce((acc, item) => acc + (item.finalPrice * item.quantity), 0);
  }, [orderItems]);

  const tax = useMemo(() => {
    if (!appSettings.isTaxEnabled) return 0;
    return subtotal * 0.11;
  }, [subtotal, appSettings.isTaxEnabled]);

  const calculateDiscount = useCallback((voucher: Voucher | null, currentSubtotal: number, currentItems: OrderItem[]): number => {
    if (!voucher) return 0;
    switch (voucher.type) {
        case 'fixed':
            return voucher.value;
        case 'percentage':
            return currentSubtotal * (voucher.value / 100);
        case 'bogo':
            const bogoItem = currentItems.find(item => item.item.type === 'product' && item.item.id === voucher.bogoProductId);
            const bogoProduct = products.find(p => p.id === voucher.bogoProductId);
            if (bogoItem && bogoProduct && voucher.bogoBuy && voucher.bogoGet) {
                // Number of times the BOGO offer is triggered
                const bogoSets = Math.floor(bogoItem.quantity / (voucher.bogoBuy + voucher.bogoGet));
                // Total free items from the triggered sets
                const freeItemsFromSets = bogoSets * voucher.bogoGet;
                // Check remaining items after full sets are accounted for
                const remainingItems = bogoItem.quantity % (voucher.bogoBuy + voucher.bogoGet);
                // Check if remaining items are enough for one more 'get'
                const additionalFreeItems = remainingItems >= voucher.bogoBuy ? Math.min(voucher.bogoGet, remainingItems - voucher.bogoBuy) : 0;
                
                const totalFreeItems = freeItemsFromSets + additionalFreeItems;

                if (totalFreeItems > 0) {
                    return totalFreeItems * bogoProduct.price;
                }
            }
            return 0;
        default:
            return 0;
    }
  }, [products]);

  const total = useMemo(() => subtotal - discount + tax, [subtotal, discount, tax]);

  const suggestedVouchers = useMemo(() => {
    const now = new Date();
    const currentDay = now.getDay();
    const currentHour = now.getHours();

    return vouchers.filter(v => {
      if (!v.isActive) return false;
      
      if (v.minPurchase && subtotal < v.minPurchase) return false;
      if (v.validDays && v.validDays.length > 0 && !v.validDays.includes(currentDay)) return false;
      if (v.validFromHour !== undefined && currentHour < v.validFromHour) return false;
      if (v.validToHour !== undefined && currentHour >= v.validToHour) return false;
      if (v.type === 'bogo' && !orderItems.some(item => item.item.type === 'product' && item.item.id === v.bogoProductId)) return false;
      
      const potentialDiscount = calculateDiscount(v, subtotal, orderItems);
      if (potentialDiscount <= 0) return false;

      return true;
    });
  }, [subtotal, orderItems, calculateDiscount, vouchers]);

  const handleApplyVoucher = useCallback(() => {
    if (!voucherCode) return;
    const voucher = vouchers.find(v => v.code.toLowerCase() === voucherCode.toLowerCase());
    if (!voucher) {
        toast({ variant: 'destructive', title: 'Voucher tidak ditemukan' });
        return;
    }

    const now = new Date();

    if (!voucher.isActive) {
        toast({ variant: 'destructive', title: 'Voucher tidak valid atau kedaluwarsa' });
        return;
    }
    if (voucher.minPurchase && subtotal < voucher.minPurchase) {
        toast({ variant: 'destructive', title: `Minimal pembelian ${formatCurrency(voucher.minPurchase)}` });
        return;
    }
    
    const currentDay = now.getDay();
    const currentHour = now.getHours();
    if (voucher.validDays && voucher.validDays.length > 0 && !voucher.validDays.includes(currentDay)) {
        toast({ variant: 'destructive', title: 'Voucher tidak berlaku hari ini' });
        return;
    }
    if (voucher.validFromHour !== undefined && currentHour < voucher.validFromHour) {
        toast({ variant: 'destructive', title: 'Voucher belum berlaku jam ini' });
        return;
    }
    if (voucher.validToHour !== undefined && currentHour >= voucher.validToHour) {
        toast({ variant: 'destructive', title: 'Voucher sudah tidak berlaku jam ini' });
        return;
    }

    const calculatedDiscount = calculateDiscount(voucher, subtotal, orderItems);
    if (calculatedDiscount > 0) {
        setAppliedVoucher(voucher);
        setDiscount(calculatedDiscount);
        toast({ title: 'Voucher berhasil diterapkan!' });
    } else {
        toast({ variant: 'destructive', title: 'Voucher tidak dapat diterapkan pada pesanan ini' });
    }
  }, [voucherCode, subtotal, orderItems, calculateDiscount, toast, vouchers]);

  const handleRemoveVoucher = () => {
    setAppliedVoucher(null);
    setDiscount(0);
    setVoucherCode('');
    toast({ title: 'Voucher dihapus', variant: 'default' });
  };


  useEffect(() => {
    if (appliedVoucher) {
        const newDiscount = calculateDiscount(appliedVoucher, subtotal, orderItems);
        setDiscount(newDiscount);
    }
  }, [subtotal, appliedVoucher, orderItems, calculateDiscount]);


  const handleProductSelect = (item: Product | ProductBundle) => {
    if (item.type !== 'bundle' && item.stock <= 0) {
      toast({
        variant: "destructive",
        title: "Stok Habis",
        description: `${item.name} saat ini stoknya habis.`,
      });
      return;
    }

    if (item.type === 'bundle') {
        setConfiguringBundle(item);
        return;
    }

    setOrderItems((prevItems) => {
      const existingItem = prevItems.find((i) => i.item.id === item.id && i.item.type === 'product' && !i.notes);
      if (existingItem) {
        if ('stock' in existingItem.item && existingItem.quantity >= existingItem.item.stock) {
          toast({
            variant: "destructive",
            title: "Batas Stok",
            description: `Anda tidak dapat menambahkan lebih banyak ${item.name}.`,
          });
          return prevItems;
        }
        return prevItems.map((i) =>
          i.id === existingItem.id
            ? { ...i, quantity: i.quantity + 1 }
            : i
        );
      }
      return [...prevItems, { id: `order-item-${Date.now()}`, item, quantity: 1, finalPrice: item.price }];
    });
  };
  
  const handleConfirmBundle = (bundle: ProductBundle, selections: OrderItem['selectedBundleProducts']) => {
    setOrderItems(prevItems => [
      ...prevItems,
      {
        id: `order-item-${Date.now()}`,
        item: bundle,
        quantity: 1,
        selectedBundleProducts: selections,
        finalPrice: bundle.price,
      }
    ]);
    setConfiguringBundle(null);
  };


  const updateQuantity = (orderItemId: string, newQuantity: number) => {
    setOrderItems((prevItems) => {
      const targetItem = prevItems.find(item => item.id === orderItemId);
      if (!targetItem) return prevItems;

      if (targetItem.item.type !== 'bundle') {
          const product = products.find(p => p.id === targetItem.item.id);
          if (product && newQuantity > product.stock) {
               toast({
                variant: "destructive",
                title: "Batas Stok",
                description: `Hanya tersedia ${product.stock} ${product.name}.`,
            });
            return prevItems;
          }
      }
      
      if (newQuantity > 0) {
          return prevItems.map((item) =>
              item.id === orderItemId ? { ...item, quantity: newQuantity } : item
          )
      } else {
          return prevItems.filter((item) => item.id !== orderItemId);
      }
    });
  };
  
  const handleRemoveItem = (orderItemId: string) => {
    setOrderItems((prevItems) => prevItems.filter((item) => item.id !== orderItemId));
  }

  const handleClearOrder = () => {
    setOrderItems([]);
    handleRemoveVoucher();
  };

  const handleConfirmPayment = (paymentMethod: 'Cash' | 'Credit Card' | 'E-Wallet', paidAmount: number) => {
    const newSale: Sale = {
      id: `sale-${Date.now()}`,
      timestamp: new Date(),
      items: orderItems,
      subtotal,
      tax,
      total,
      discount: discount,
      paymentMethod,
      cashierId: 'user-1',
      cashierName: 'Admin',
      paidAmount: paidAmount,
      change: paidAmount > total ? paidAmount - total : 0,
      status: 'Completed',
    };
    
    addSale(newSale);
    setLastCompletedSale(newSale);
    handleClearOrder();
    setIsCheckoutOpen(false);
  };
  
  const handleUpdateNotes = (notes: string) => {
    if (!editingNotesFor) return;
    setOrderItems(prev => prev.map(item => 
        item.id === editingNotesFor.id ? { ...item, notes } : item
    ));
    setEditingNotesFor(null);
  };

  const filteredProducts = allDisplayItems.filter(item => {
    const nameMatch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    if (!nameMatch) return false;
    if (activeCategory === 'Semua') return true;
    if (activeCategory === 'Paket') return item.type === 'bundle';
    return item.type === 'product' && item.category === activeCategory;
  });

  return (
    <>
      <div className="grid lg:grid-cols-[1fr_420px] lg:gap-6 h-[calc(100vh-8rem)]">
        <div className="lg:col-span-1 flex flex-col min-h-0">
          <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                  placeholder="Cari produk atau paket..."
                  className="pl-10 text-base md:text-sm"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
              />
          </div>
          <Tabs value={activeCategory} onValueChange={setActiveCategory} className="w-full">
            <TabsList className="h-auto flex-wrap justify-start">
              {categories.map(category => (
                <TabsTrigger key={category} value={category}>{category}</TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <div className="flex-1 mt-4 min-h-0">
            <ProductGrid 
              items={filteredProducts} 
              onProductSelect={handleProductSelect}
              onToggleFavorite={toggleFavorite}
            />
          </div>
        </div>
        <div className="h-full mt-6 lg:mt-0 flex flex-col min-h-0">
          <OrderSummary 
              items={orderItems} 
              updateQuantity={updateQuantity} 
              onClear={handleClearOrder}
              onRemoveItem={handleRemoveItem}
              onCheckout={() => setIsCheckoutOpen(true)}
              onEditNotes={(item) => setEditingNotesFor(item)}
              subtotal={subtotal}
              tax={tax}
              discount={discount}
              total={total}
              isTaxEnabled={appSettings.isTaxEnabled}
              voucherCode={voucherCode}
              setVoucherCode={setVoucherCode}
              onApplyVoucher={handleApplyVoucher}
              appliedVoucher={appliedVoucher}
              onRemoveVoucher={handleRemoveVoucher}
              suggestedVouchers={suggestedVouchers.filter(v => v.code !== appliedVoucher?.code)}
          />
        </div>
      </div>

       {configuringBundle && (
        <ConfigureBundleDialog
            isOpen={!!configuringBundle}
            onOpenChange={(isOpen) => {
                if (!isOpen) setConfiguringBundle(null);
            }}
            bundle={configuringBundle}
            onConfirm={handleConfirmBundle}
        />
      )}

      {editingNotesFor && (
        <AddNoteDialog 
          isOpen={!!editingNotesFor}
          onOpenChange={(isOpen) => {
            if (!isOpen) setEditingNotesFor(null);
          }}
          orderItem={editingNotesFor}
          onSave={handleUpdateNotes}
        />
      )}

      <CheckoutDialog
        isOpen={isCheckoutOpen}
        onOpenChange={setIsCheckoutOpen}
        items={orderItems}
        subtotal={subtotal}
        tax={tax}
        discount={discount}
        total={total}
        isTaxEnabled={appSettings.isTaxEnabled}
        onConfirmPayment={handleConfirmPayment}
        appliedVoucher={appliedVoucher}
      />
      {lastCompletedSale && (
        <PaymentSuccessDialog
          isOpen={isSuccessOpen}
          onOpenChange={setIsSuccessOpen}
          sale={lastCompletedSale}
          onReprint={() => {
            console.log("Reprinting receipt for sale:", lastCompletedSale.id)
            toast({ title: "Mencetak ulang struk..." });
          }}
        />
      )}
    </>
  );
}

    

    