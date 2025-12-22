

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
    // Recalculate subtotal based on original prices, before any discounts
    return orderItems.reduce((acc, item) => acc + (item.item.price * item.quantity), 0);
  }, [orderItems]);

  const total = useMemo(() => {
    // Total is calculated from final prices in orderItems, which may be adjusted by BOGO
    const preTaxTotal = orderItems.reduce((acc, item) => acc + (item.finalPrice * item.quantity), 0);
    const fixedPercentageDiscount = appliedVoucher?.type === 'fixed' || appliedVoucher?.type === 'percentage' ? discount : 0;
    const preTaxAndDiscountTotal = preTaxTotal - fixedPercentageDiscount;
    const taxAmount = appSettings.isTaxEnabled ? preTaxAndDiscountTotal * 0.11 : 0;
    return preTaxAndDiscountTotal + taxAmount;
  }, [orderItems, discount, appSettings.isTaxEnabled, appliedVoucher]);
  
  const tax = useMemo(() => {
    const preTaxTotal = orderItems.reduce((acc, item) => acc + (item.finalPrice * item.quantity), 0);
     const fixedPercentageDiscount = appliedVoucher?.type === 'fixed' || appliedVoucher?.type === 'percentage' ? discount : 0;
    const preTaxAndDiscountTotal = preTaxTotal - fixedPercentageDiscount;
    if (!appSettings.isTaxEnabled) return 0;
    return preTaxAndDiscountTotal * 0.11;
  }, [orderItems, discount, appSettings.isTaxEnabled, appliedVoucher]);

  const suggestedVouchers = vouchers;

  const calculateDiscount = useCallback((voucher: Voucher, currentSubtotal: number, currentItems: OrderItem[]): number => {
    if (!voucher) return 0;
    switch (voucher.type) {
        case 'fixed':
            return voucher.value;
        case 'percentage':
            // Percentage discount should apply to the subtotal of non-BOGO-affected items
            return currentItems.reduce((acc, item) => acc + item.finalPrice * item.quantity, 0) * (voucher.value / 100);
        case 'bogo':
            // BOGO discount is handled by changing finalPrice, so we return 0 here for the generic discount.
            return 0;
        default:
            return 0;
    }
  }, []);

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
    
    const preDiscountSubtotal = orderItems.reduce((acc, item) => acc + item.item.price * item.quantity, 0);

    if (voucher.minPurchase && preDiscountSubtotal < voucher.minPurchase) {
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
    
    const potentialDiscount = calculateDiscount(voucher, preDiscountSubtotal, orderItems);
    
    if (voucher.type === 'bogo') {
      const bogoItem = orderItems.find(item => item.item.type === 'product' && item.item.id === voucher.bogoProductId);
      if (!bogoItem) {
         toast({ variant: 'destructive', title: 'Produk promo tidak ada di pesanan.' });
         return;
      }
      if (voucher.bogoBuy && bogoItem.quantity < voucher.bogoBuy) {
         toast({ variant: 'destructive', title: `Beli minimal ${voucher.bogoBuy} untuk promo ini.` });
         return;
      }

    } else {
        if (potentialDiscount <= 0) {
            toast({ variant: 'destructive', title: 'Voucher tidak dapat diterapkan pada pesanan ini' });
            return;
        }
    }
    
    setAppliedVoucher(voucher);
    toast({ title: 'Voucher berhasil diterapkan!' });

  }, [voucherCode, orderItems, calculateDiscount, toast, vouchers]);

  const handleRemoveVoucher = () => {
    setAppliedVoucher(null);
    setDiscount(0);
    setVoucherCode('');
    // Reset all final prices to original prices
    setOrderItems(currentItems => currentItems.map(item => ({
      ...item,
      finalPrice: item.item.price
    })));
    toast({ title: 'Voucher dihapus', variant: 'default' });
  };


  useEffect(() => {
    let newDiscount = 0;
    // Start with a fresh copy of items, with finalPrice reset to original price
    let newItems = orderItems.map(item => ({ ...item, finalPrice: item.item.price }));

    if (appliedVoucher) {
        if (appliedVoucher.type === 'bogo' && appliedVoucher.bogoProductId && appliedVoucher.bogoBuy && appliedVoucher.bogoGet) {
            const { bogoProductId, bogoBuy, bogoGet } = appliedVoucher;
            const bogoItemIndex = newItems.findIndex(i => i.item.type === 'product' && i.item.id === bogoProductId);

            if (bogoItemIndex !== -1) {
                const bogoItem = newItems[bogoItemIndex];
                const promoSetSize = bogoBuy + bogoGet;
                
                if (bogoItem.quantity >= bogoBuy) {
                    const numberOfPromoSets = Math.floor(bogoItem.quantity / promoSetSize);
                    const remainingItems = bogoItem.quantity % promoSetSize;
                    
                    let freeItemsCount = numberOfPromoSets * bogoGet;
                    
                    // Check if remaining items qualify for more free items (e.g., buy 2 get 1, customer buys 3. The 3rd is free)
                    // In a "Buy N get M" promo, if you have bought N items, you get M free. So if you have N+M, you paid for N.
                    if (remainingItems >= bogoBuy) {
                        freeItemsCount += Math.min(bogoGet, remainingItems - bogoBuy);
                    }
                    
                    if (freeItemsCount > 0) {
                        const originalPrice = bogoItem.item.price;
                        const paidQty = bogoItem.quantity - freeItemsCount;
                        const newAveragePrice = (paidQty * originalPrice) / bogoItem.quantity;
                        newItems[bogoItemIndex] = { ...bogoItem, finalPrice: newAveragePrice };
                    }
                }
            }
        } else {
            // For fixed or percentage, calculate discount on current items
            const currentSubtotal = newItems.reduce((acc, item) => acc + item.finalPrice * item.quantity, 0);
            newDiscount = calculateDiscount(appliedVoucher, currentSubtotal, newItems);
        }
    }
    
    setDiscount(newDiscount);
    // Use a functional update to prevent stale state issues, comparing old and new states.
    setOrderItems(currentOrderItems => {
      // Deep comparison to avoid infinite loops
      if (JSON.stringify(currentOrderItems) !== JSON.stringify(newItems)) {
        return newItems;
      }
      return currentOrderItems;
    });

}, [appliedVoucher, orderItems.map(i => i.quantity).join(), vouchers, calculateDiscount]); // Re-run when quantity changes, or voucher changes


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
    const finalSubtotal = orderItems.reduce((acc, item) => acc + (item.item.price * item.quantity), 0);
    const bogoDiscount = finalSubtotal - orderItems.reduce((acc, item) => acc + (item.finalPrice * item.quantity), 0);
    const finalTotalDiscount = bogoDiscount + discount;

    const newSale: Sale = {
      id: `sale-${Date.now()}`,
      timestamp: new Date(),
      items: orderItems,
      subtotal: finalSubtotal,
      tax,
      total,
      discount: finalTotalDiscount,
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
  
  const totalDiscount = subtotal - orderItems.reduce((acc, item) => acc + item.finalPrice * item.quantity, 0) + discount;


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
              discount={totalDiscount}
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
        discount={totalDiscount}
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
