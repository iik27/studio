
'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import type { OrderItem, Product, Sale, Voucher, ProductBundle } from '@/lib/types';
import ProductGrid from '@/components/pos/product-grid';
import OrderSummary from '@/components/pos/order-summary';
import { Input } from '@/components/ui/input';
import { Power, RefreshCw, Search } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import CheckoutDialog from '@/components/pos/checkout-dialog';
import PaymentSuccessDialog from '@/components/pos/payment-success-dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatCurrency } from '@/lib/utils';
import ConfigureBundleDialog from '@/components/pos/configure-bundle-dialog';
import { useData } from '@/context/data-context';
import AddNoteDialog from '@/components/pos/add-note-dialog';
import { Button } from '@/components/ui/button';

export default function POSPage() {
  const { 
    products, 
    bundles, 
    vouchers,
    addSale,
    appSettings,
    toggleFavorite,
    syncData,
    getNextQueueNumber,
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
    return orderItems.reduce((acc, item) => acc + (item.item.price * item.quantity), 0);
  }, [orderItems]);

  const total = useMemo(() => {
    const preTaxTotal = orderItems.reduce((acc, item) => acc + (item.finalPrice * item.quantity), 0);
    const taxAmount = appSettings.isTaxEnabled ? preTaxTotal * 0.11 : 0;
    return preTaxTotal + taxAmount;
  }, [orderItems, appSettings.isTaxEnabled]);
  
  const tax = useMemo(() => {
    const preTaxTotal = orderItems.reduce((acc, item) => acc + (item.finalPrice * item.quantity), 0);
    if (!appSettings.isTaxEnabled) return 0;
    return preTaxTotal * 0.11;
  }, [orderItems, appSettings.isTaxEnabled]);

  const suggestedVouchers = useMemo(() => {
    if (orderItems.length === 0) return [];
    
    const currentSubtotal = orderItems.reduce((acc, item) => acc + item.item.price * item.quantity, 0);
    const orderItemIds = new Set(orderItems.map(item => item.item.id));
    const orderItemCategories = new Set(orderItems.map(item => (item.item as Product).category).filter(Boolean));

    return vouchers.filter(v => {
      if (!v.isActive) return false;

      const now = new Date();
      const currentDay = now.getDay();
      const currentHour = now.getHours();
      
      if (v.validDays && v.validDays.length > 0 && !v.validDays.includes(currentDay)) return false;
      if (v.validFromHour !== undefined && currentHour < v.validFromHour) return false;
      if (v.validToHour !== undefined && currentHour >= v.validToHour) return false;
      if (v.minPurchase && currentSubtotal < v.minPurchase) return false;

      if (v.type === 'bogo' && v.bogoBuyProductId) {
        if (!orderItemIds.has(v.bogoBuyProductId)) return false;
      }
      
      if (v.applicableTo === 'products' && v.applicableProductIds?.length) {
        if (!v.applicableProductIds.some(id => orderItemIds.has(id))) return false;
      }

      if (v.applicableTo === 'categories' && v.applicableCategories?.length) {
          if (!v.applicableCategories.some(cat => orderItemCategories.has(cat))) return false;
      }

      return true;
    });
  }, [vouchers, orderItems]);

  const handleSilentRemoveVoucher = useCallback(() => {
    setAppliedVoucher(null);
    setDiscount(0);
    setVoucherCode('');
    // This function now only cleans up voucher-related state.
    // It does NOT call setOrderItems to avoid race conditions.
  }, []);

  const validateAndApplyVoucher = useCallback((voucher: Voucher | null, currentItems: OrderItem[]): OrderItem[] => {
    if (!voucher) {
      setDiscount(0);
      return currentItems
        .filter(item => !item.isFreebie)
        .map(item => ({ ...item, finalPrice: item.item.price }));
    }

    const getApplicableSubtotal = (items: OrderItem[]) => {
        if (voucher.applicableTo === 'all') {
            return items.reduce((acc, item) => acc + item.item.price * item.quantity, 0);
        }
        return items.filter(item => {
            if (voucher.applicableTo === 'all') return true;
            if (item.item.type === 'bundle') return false; 
            if (voucher.applicableTo === 'products') {
                return voucher.applicableProductIds?.includes(item.item.id);
            }
            if (voucher.applicableTo === 'categories') {
                return voucher.applicableCategories?.includes((item.item as Product).category);
            }
            return false;
        }).reduce((acc, item) => acc + item.item.price * item.quantity, 0);
    };

    const itemsWithoutFreebies = currentItems.filter(i => !i.isFreebie);
    const applicableSubtotal = getApplicableSubtotal(itemsWithoutFreebies);
    const totalOrderSubtotal = itemsWithoutFreebies.reduce((acc, item) => acc + item.item.price * item.quantity, 0);
    
    const bogoBuyItem = voucher.type === 'bogo' && voucher.bogoBuyProductId
      ? itemsWithoutFreebies.find(item => item.item.id === voucher.bogoBuyProductId)
      : null;

    const isStillValid =
      voucher.isActive &&
      !(voucher.minPurchase && totalOrderSubtotal < voucher.minPurchase) &&
      !(voucher.type === 'bogo' && (!bogoBuyItem || (bogoBuyItem.quantity < (voucher.bogoBuyQuantity ?? 1))));


    if (!isStillValid) {
      handleSilentRemoveVoucher();
      toast({ variant: 'destructive', title: 'Voucher tidak lagi valid', description: 'Kondisi voucher tidak terpenuhi setelah perubahan pesanan.' });
      return itemsWithoutFreebies.map(item => ({ ...item, finalPrice: item.item.price }));
    }

    let newDiscount = 0;
    let itemsWithDiscounts = itemsWithoutFreebies.map(item => ({ ...item, finalPrice: item.item.price }));
    let freebies: OrderItem[] = [];

    if (voucher.type === 'bogo' && voucher.bogoBuyProductId && voucher.bogoBuyQuantity && voucher.bogoGetProductId && voucher.bogoGetQuantity) {
      const { bogoBuyQuantity, bogoGetProductId, bogoGetQuantity, id: voucherId } = voucher;
      if (bogoBuyItem) {
        const numOfPromos = Math.floor(bogoBuyItem.quantity / bogoBuyQuantity);
        if (numOfPromos > 0) {
          const freeProduct = products.find(p => p.id === bogoGetProductId);
          if (freeProduct) {
            const totalFreebies = numOfPromos * bogoGetQuantity;
            freebies.push({
              id: `freebie-${voucherId}-${bogoGetProductId}`,
              item: freeProduct,
              quantity: totalFreebies,
              finalPrice: 0,
              isFreebie: true,
              triggeredByVoucherId: voucherId,
            });
          }
        }
      }
    } else if ((voucher.type === 'fixed' || voucher.type === 'percentage') && applicableSubtotal > 0) {
      if (voucher.type === 'fixed') {
        newDiscount = voucher.value;
      } else if (voucher.type === 'percentage') {
        const calculatedDiscount = applicableSubtotal * (voucher.value / 100);
        newDiscount = voucher.maxDiscount ? Math.min(calculatedDiscount, voucher.maxDiscount) : calculatedDiscount;
      }

      itemsWithDiscounts = itemsWithDiscounts.map(item => {
        const isApplicable = voucher.applicableTo === 'all' ||
          (item.item.type !== 'bundle' &&
            ((voucher.applicableTo === 'products' && voucher.applicableProductIds?.includes(item.item.id)) ||
             (voucher.applicableTo === 'categories' && voucher.applicableCategories?.includes((item.item as Product).category)))
          );
        
        if (isApplicable) {
          const proportion = (item.item.price * item.quantity) / applicableSubtotal;
          const itemDiscount = newDiscount * proportion;
          const newFinalPrice = item.item.price - (itemDiscount / item.quantity);
          return { ...item, finalPrice: newFinalPrice > 0 ? newFinalPrice : 0 };
        }
        return item;
      });
    }

    setDiscount(newDiscount);
    return [...itemsWithDiscounts, ...freebies];
  }, [products, toast, handleSilentRemoveVoucher]);

  const handleApplyVoucher = useCallback(() => {
    if (!voucherCode) return;
    const voucher = vouchers.find(v => v.code.toLowerCase() === voucherCode.toLowerCase());
    if (!voucher) {
        toast({ variant: 'destructive', title: 'Voucher tidak ditemukan' });
        return;
    }

    if (!voucher.isActive) {
        toast({ variant: 'destructive', title: 'Voucher tidak valid atau kedaluwarsa' });
        return;
    }
    
    if (voucher.usageLimit && voucher.usageCount >= voucher.usageLimit) {
        toast({ variant: 'destructive', title: 'Voucher sudah habis digunakan' });
        return;
    }

    const preDiscountSubtotal = orderItems.reduce((acc, item) => acc + item.item.price * item.quantity, 0);

    if (voucher.minPurchase && preDiscountSubtotal < voucher.minPurchase) {
        toast({ variant: 'destructive', title: `Minimal pembelian ${formatCurrency(voucher.minPurchase)}` });
        return;
    }
    
    const now = new Date();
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
    
    if (voucher.type === 'bogo' && voucher.bogoBuyProductId && voucher.bogoBuyQuantity) {
      const bogoBuyItem = orderItems.find(item => item.item.type === 'product' && item.item.id === voucher.bogoBuyProductId);
      if (!bogoBuyItem) {
         toast({ variant: 'destructive', title: 'Produk promo tidak ada di pesanan.' });
         return;
      }
      if (bogoBuyItem.quantity < voucher.bogoBuyQuantity) {
         toast({ variant: 'destructive', title: `Beli minimal ${voucher.bogoBuyQuantity} untuk promo ini.` });
         return;
      }
    }
    
    setAppliedVoucher(voucher);
    const newItems = validateAndApplyVoucher(voucher, orderItems);
    setOrderItems(newItems);
    toast({ title: 'Voucher berhasil diterapkan!' });

  }, [voucherCode, orderItems, toast, vouchers, validateAndApplyVoucher]);

  const handleRemoveVoucher = useCallback(() => {
    handleSilentRemoveVoucher();
    const newItems = validateAndApplyVoucher(null, orderItems);
    setOrderItems(newItems);
    toast({ title: 'Voucher dihapus', variant: 'default' });
  }, [handleSilentRemoveVoucher, toast, orderItems, validateAndApplyVoucher]);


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
      const existingItem = prevItems.find((i) => i.item.id === item.id && i.item.type === 'product' && !i.notes && !i.isFreebie);
      let newItems;
      if (existingItem) {
        if ('stock' in existingItem.item && existingItem.quantity >= existingItem.item.stock) {
          toast({
            variant: "destructive",
            title: "Batas Stok",
            description: `Anda tidak dapat menambahkan lebih banyak ${item.name}.`,
          });
          return prevItems;
        }
        newItems = prevItems.map((i) =>
          i.id === existingItem.id
            ? { ...i, quantity: i.quantity + 1 }
            : i
        );
      } else {
        newItems = [...prevItems, { id: `order-item-${Date.now()}`, item, quantity: 1, finalPrice: item.price }];
      }
      return validateAndApplyVoucher(appliedVoucher, newItems);
    });
  };
  
  const handleConfirmBundle = (bundle: ProductBundle, selections: OrderItem['selectedBundleProducts']) => {
    setOrderItems(prevItems => {
        const newItems = [
            ...prevItems,
            {
                id: `order-item-${Date.now()}`,
                item: bundle,
                quantity: 1,
                selectedBundleProducts: selections,
                finalPrice: bundle.price,
            }
        ];
        return validateAndApplyVoucher(appliedVoucher, newItems);
    });
    setConfiguringBundle(null);
  };


  const updateQuantity = (orderItemId: string, newQuantity: number) => {
    setOrderItems((prevItems) => {
      const targetItem = prevItems.find(item => item.id === orderItemId);
      if (!targetItem || targetItem.isFreebie) return prevItems;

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
      
      let newItems;
      if (newQuantity > 0) {
          newItems = prevItems.map((item) =>
              item.id === orderItemId ? { ...item, quantity: newQuantity } : item
          );
      } else {
          newItems = prevItems.filter((item) => item.id !== orderItemId);
      }
      return validateAndApplyVoucher(appliedVoucher, newItems);
    });
  };
  
  const handleRemoveItem = (orderItemId: string) => {
    setOrderItems((prevItems) => {
        const newItems = prevItems.filter((item) => item.id !== orderItemId);
        return validateAndApplyVoucher(appliedVoucher, newItems);
    });
  }

  const handleClearOrder = () => {
    setOrderItems([]);
    handleSilentRemoveVoucher();
  };

  const handleConfirmPayment = (paymentMethod: 'Cash' | 'Credit Card' | 'E-Wallet' | 'QRIS', paidAmount: number) => {
    const finalSubtotal = orderItems.reduce((acc, item) => item.isFreebie ? acc : acc + (item.item.price * item.quantity), 0);
    const finalTotal = total; // Use the already calculated total state
    const finalDiscount = discount; // Use the already calculated discount state

    const newSaleData: Omit<Sale, 'id' | 'queueNumber'> = {
      timestamp: new Date(),
      items: orderItems,
      subtotal: finalSubtotal,
      tax,
      total: finalTotal,
      discount: finalDiscount,
      paymentMethod,
      cashierId: 'user-1',
      cashierName: 'Admin',
      paidAmount: paidAmount,
      change: paidAmount > total ? paidAmount - total : 0,
      status: 'Completed',
      shiftId: 'SHIFT-SIMULATED', // Will be replaced by actual shift management
      shiftLabel: 'Shift Saat Ini', // Will be replaced by actual shift management
      appliedVoucherCode: appliedVoucher?.code,
    };
    
    // addSale returns the full sale object including the generated ID and queue number
    const completedSale = addSale({
      ...newSaleData,
      id: `sale-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    });

    setLastCompletedSale(completedSale);
    handleClearOrder();
    setIsCheckoutOpen(false);
  };
  
  const handleUpdateNotes = (notes: string) => {
    if (!editingNotesFor) return;
    setOrderItems(prev => {
        const newItems = prev.map(item => 
            item.id === editingNotesFor.id ? { ...item, notes } : item
        );
        // Note validation doesn't need to re-validate voucher
        return newItems;
    });
    setEditingNotesFor(null);
  };

  const handleSyncData = () => {
    syncData();
    toast({
        title: "Sinkronisasi Berhasil",
        description: "Data produk dan voucher telah diperbarui.",
    });
  };

  const filteredProducts = allDisplayItems.filter(item => {
    const nameMatch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    if (!nameMatch) return false;
    if (activeCategory === 'Semua') return true;
    if (activeCategory === 'Paket') return item.type === 'bundle';
    return item.type === 'product' && item.category === activeCategory;
  });
  
  const totalDiscount = discount;


  return (
    <>
      <div className="grid lg:grid-cols-[1fr_380px] lg:gap-6 h-[calc(100vh-8rem)]">
        <div className="lg:col-span-1 flex flex-col min-h-0">
          <div className='flex items-center gap-4 mb-4'>
            <div className="relative flex-grow">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                    placeholder="Cari produk atau paket..."
                    className="pl-10 text-base md:text-sm"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            <Button variant="outline" className='shrink-0' onClick={handleSyncData}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Sinkronisasi Data
            </Button>
            <Button variant="outline" className='shrink-0' onClick={() => toast({ title: 'Fitur Segera Hadir', description: 'Logika buka/tutup shift sedang dalam pengembangan.'})}>
              <Power className="mr-2 h-4 w-4" />
              Manajemen Shift
            </Button>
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
        <div className="h-full mt-6 lg:mt-0 flex flex-col min-h-0">
          <OrderSummary 
              items={orderItems} 
              vouchers={vouchers}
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
