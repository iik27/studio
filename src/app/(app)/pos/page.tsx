
'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import type { OrderItem, Product, Sale, Voucher, ProductBundle } from '@/lib/types';
import ProductGrid from '@/components/pos/product-grid';
import OrderSummary from '@/components/pos/order-summary';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import CheckoutDialog from '@/components/pos/checkout-dialog';
import PaymentSuccessDialog from '@/components/pos/payment-success-dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import ConfigureBundleDialog from '@/components/pos/configure-bundle-dialog';
import { useData } from '@/context/data-context';
import AddNoteDialog from '@/components/pos/add-note-dialog';
import VoucherDialog from '@/components/pos/voucher-dialog';
import useOrderStore, { useOrderActions, useOrderItems, useOrderVoucher } from '@/store/order-store';

export default function POSPage() {
  const { 
    products, 
    bundles, 
    vouchers,
    addSale,
    appSettings,
    toggleFavorite,
    getNextQueueNumber,
  } = useData();
  
  const { toast } = useToast();
  
  // Zustand state and actions
  const orderItems = useOrderItems();
  const appliedVoucher = useOrderVoucher();
  const { 
    addItem, 
    updateQuantity, 
    removeItem, 
    clearOrder, 
    applyVoucher, 
    removeVoucher,
    updateNotes
  } = useOrderActions();

  // Local UI state
  const [searchTerm, setSearchTerm] = useState('');
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [lastCompletedSale, setLastCompletedSale] = useState<Sale | null>(null);
  const [isSuccessOpen, setIsSuccessOpen] = useState(false);
  const [isVoucherDialogOpen, setIsVoucherDialogOpen] = useState(false);
  const [configuringBundle, setConfiguringBundle] = useState<ProductBundle | null>(null);
  const [editingNotesFor, setEditingNotesFor] = useState<OrderItem | null>(null);
  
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
  
  // Voucher and totals calculation
  const { validatedOrderItems, subtotal, discount, total, tax } = useMemo(() => {
    const itemsWithoutFreebies = orderItems.filter(item => !item.isFreebie);
    let itemsWithDiscounts = itemsWithoutFreebies.map(item => ({ ...item, finalPrice: item.item.price }));
    let freebies: OrderItem[] = [];

    const baseSubtotal = itemsWithoutFreebies.reduce((acc, item) => acc + item.item.price * item.quantity, 0);

    if (appliedVoucher) {
        const applicableSubtotal = itemsWithoutFreebies.filter(item => {
            if (appliedVoucher.applicableTo === 'all') return true;
            if (item.item.type === 'bundle') return false; 
            if (appliedVoucher.applicableTo === 'products') {
                return appliedVoucher.applicableProductIds?.includes(item.item.id);
            }
            if (appliedVoucher.applicableTo === 'categories') {
                return appliedVoucher.applicableCategories?.includes((item.item as Product).category);
            }
            return false;
        }).reduce((acc, item) => acc + item.item.price * item.quantity, 0);

        if (appliedVoucher.type === 'bogo' && appliedVoucher.bogoBuyProductId && appliedVoucher.bogoGetProductId) {
          const buyItem = itemsWithDiscounts.find(item => item.item.id === appliedVoucher.bogoBuyProductId);
          if (buyItem) {
              const freeProduct = products.find(p => p.id === appliedVoucher.bogoGetProductId);
              const numPromos = Math.floor(buyItem.quantity / (appliedVoucher.bogoBuyQuantity || 1));
              if (numPromos > 0 && freeProduct) {
                  const totalFreebies = numPromos * (appliedVoucher.bogoGetQuantity || 1);
                  freebies.push({
                      id: `freebie-${appliedVoucher.id}-${freeProduct.id}`,
                      item: freeProduct,
                      quantity: totalFreebies,
                      finalPrice: 0,
                      isFreebie: true,
                      triggeredByVoucherId: appliedVoucher.id,
                  });
              }
          }
        } else if ((appliedVoucher.type === 'fixed' || appliedVoucher.type === 'percentage') && applicableSubtotal > 0) {
            let totalDiscount = 0;
            if (appliedVoucher.type === 'fixed') {
                totalDiscount = appliedVoucher.value;
            } else {
                const calculatedDiscount = applicableSubtotal * (appliedVoucher.value / 100);
                totalDiscount = appliedVoucher.maxDiscount ? Math.min(calculatedDiscount, appliedVoucher.maxDiscount) : calculatedDiscount;
            }

            itemsWithDiscounts = itemsWithDiscounts.map(item => {
              const isApplicable = appliedVoucher.applicableTo === 'all' ||
                (item.item.type !== 'bundle' &&
                  ((appliedVoucher.applicableTo === 'products' && appliedVoucher.applicableProductIds?.includes(item.item.id)) ||
                   (appliedVoucher.applicableTo === 'categories' && appliedVoucher.applicableCategories?.includes((item.item as Product).category)))
                );
              
              if (isApplicable) {
                const proportion = (item.item.price * item.quantity) / applicableSubtotal;
                const itemDiscount = totalDiscount * proportion;
                const newFinalPrice = item.item.price - (itemDiscount / item.quantity);
                return { ...item, finalPrice: newFinalPrice > 0 ? newFinalPrice : 0 };
              }
              return item;
            });
        }
    }
    
    const finalItems = [...itemsWithDiscounts, ...freebies];
    const finalTotalWithDiscount = finalItems.reduce((acc, item) => acc + item.finalPrice * item.quantity, 0);
    const finalDiscount = baseSubtotal - finalTotalWithDiscount;
    const finalTax = appSettings.isTaxEnabled ? finalTotalWithDiscount * 0.11 : 0;
    const finalTotal = finalTotalWithDiscount + finalTax;

    return { validatedOrderItems: finalItems, subtotal: baseSubtotal, discount: finalDiscount, total: finalTotal, tax: finalTax };

  }, [orderItems, appliedVoucher, products, appSettings.isTaxEnabled]);

  // Handler functions now call Zustand actions
  const handleProductSelect = (item: Product | ProductBundle) => {
    if (item.type !== 'bundle' && item.stock <= 0) {
      toast({ variant: "destructive", title: "Stok Habis", description: `${item.name} saat ini stoknya habis.` });
      return;
    }
    if (item.type === 'bundle') {
      setConfiguringBundle(item);
      return;
    }
    const error = addItem(item);
    if (error) {
      toast({ variant: "destructive", title: "Batas Stok", description: error });
    }
  };

  const handleConfirmBundle = (bundle: ProductBundle, selections: OrderItem['selectedBundleProducts']) => {
    addItem(bundle, selections);
    setConfiguringBundle(null);
  };
  
  const handleUpdateQuantity = (orderItemId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
        handleRemoveItem(orderItemId);
        return;
    }
    const error = updateQuantity(orderItemId, newQuantity);
    if (error) {
        toast({ variant: "destructive", title: "Batas Stok", description: error });
    }
  };

  const handleRemoveItem = (orderItemId: string) => {
    const itemToRemove = orderItems.find(item => item.id === orderItemId);
    removeItem(orderItemId);
    // If the removed item is a BOGO trigger, remove the voucher to re-evaluate
    if (appliedVoucher?.type === 'bogo' && itemToRemove?.item.id === appliedVoucher.bogoBuyProductId) {
      handleSilentRemoveAndReset();
    }
  };

  const handleApplyVoucher = useCallback((voucher: Voucher) => {
    applyVoucher(voucher);
    setIsVoucherDialogOpen(false);
    toast({ title: 'Voucher berhasil diterapkan!' });
  }, [applyVoucher, toast]);

  const handleSilentRemoveAndReset = useCallback(() => {
    removeVoucher();
  }, [removeVoucher]);

  const handleUpdateNotes = (notes: string) => {
    if (!editingNotesFor) return;
    updateNotes(editingNotesFor.id, notes);
    setEditingNotesFor(null);
  };

  const handleSuccess = (sale: Sale) => {
    setLastCompletedSale(sale);
    setIsSuccessOpen(true);
    clearOrder();
    setIsCheckoutOpen(false);
  }

  const handleConfirmPayment = (paymentMethod: 'Cash' | 'Credit Card' | 'E-Wallet' | 'QRIS', paidAmount: number) => {
    const newSaleData: Omit<Sale, 'id' | 'queueNumber'> = {
      timestamp: new Date(),
      items: validatedOrderItems,
      subtotal,
      tax,
      total,
      discount,
      paymentMethod,
      cashierId: 'user-1',
      cashierName: 'Admin',
      paidAmount: paidAmount,
      change: paidAmount > total ? paidAmount - total : 0,
      status: 'Completed',
      shiftId: 'SHIFT-SIMULATED', 
      shiftLabel: 'Shift Saat Ini', 
      appliedVoucherCode: appliedVoucher?.code,
    };
    
    const completedSale = addSale({
      ...newSaleData,
      id: `sale-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    });

    handleSuccess(completedSale);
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
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6 h-[calc(100vh-8rem)]">
        <div className="flex flex-col min-h-0">
          <div className='flex items-center gap-4 mb-4'>
            <div className="relative flex-grow">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                    placeholder="Cari produk atau paket..."
                    className="pl-10"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
          </div>
          <Tabs value={activeCategory} onValueChange={setActiveCategory} className="w-full">
            <TabsList className="h-auto flex-wrap justify-start">
              {categories.map(category => (
                <TabsTrigger key={category} value={category}>{category}</TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <div className="flex-1 mt-4 min-h-0 @container">
            <ProductGrid 
              items={filteredProducts} 
              onProductSelect={handleProductSelect}
              onToggleFavorite={toggleFavorite}
            />
          </div>
        </div>
        <div className="h-full flex flex-col min-h-0 lg:h-auto lg:min-h-[35vh]">
          <OrderSummary 
              items={validatedOrderItems} 
              updateQuantity={handleUpdateQuantity} 
              onClear={clearOrder}
              onRemoveItem={handleRemoveItem}
              onCheckout={() => setIsCheckoutOpen(true)}
              onEditNotes={(item) => setEditingNotesFor(item)}
              subtotal={subtotal}
              tax={tax}
              discount={discount}
              total={total}
              isTaxEnabled={appSettings.isTaxEnabled}
              appliedVoucher={appliedVoucher}
              onRemoveVoucher={handleSilentRemoveAndReset}
              onVoucherClick={() => setIsVoucherDialogOpen(true)}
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
      
      <VoucherDialog
        isOpen={isVoucherDialogOpen}
        onOpenChange={setIsVoucherDialogOpen}
        orderItems={orderItems}
        vouchers={vouchers}
        appliedVoucher={appliedVoucher}
        onApplyVoucher={handleApplyVoucher}
        onRemoveVoucher={handleSilentRemoveAndReset}
      />

      <CheckoutDialog
        isOpen={isCheckoutOpen}
        onOpenChange={setIsCheckoutOpen}
        items={validatedOrderItems}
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
