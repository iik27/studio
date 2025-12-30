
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

  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();

  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [lastCompletedSale, setLastCompletedSale] = useState<Sale | null>(null);
  const [isSuccessOpen, setIsSuccessOpen] = useState(false);
  
  const [isVoucherDialogOpen, setIsVoucherDialogOpen] = useState(false);
  const [appliedVoucher, setAppliedVoucher] = useState<Voucher | null>(null);
  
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
  
  const handleRemoveVoucher = useCallback(() => {
    setAppliedVoucher(null);
  }, []);

  const validateAndApplyVoucher = useCallback((voucher: Voucher | null, currentItems: OrderItem[]): OrderItem[] => {
    const itemsWithoutFreebies = currentItems.filter(i => !i.isFreebie);
    
    if (!voucher) {
      return itemsWithoutFreebies.map(item => ({ ...item, finalPrice: item.item.price }));
    }

    const getApplicableSubtotal = (items: OrderItem[]) => {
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
      handleRemoveVoucher();
      // Don't toast here to avoid re-render issues
      return itemsWithoutFreebies.map(item => ({ ...item, finalPrice: item.item.price }));
    }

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
      let newDiscount = 0;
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

    return [...itemsWithDiscounts, ...freebies];
  }, [products, handleRemoveVoucher]);

  const validatedOrderItems = useMemo(() => {
    return validateAndApplyVoucher(appliedVoucher, orderItems);
  }, [appliedVoucher, orderItems, validateAndApplyVoucher]);
  
  // This effect syncs the validated items (with voucher logic) back to the main order state
  useEffect(() => {
    const originalItemIds = new Set(orderItems.map(i => i.id));
    const validatedItemIds = new Set(validatedOrderItems.map(i => i.id));

    if (originalItemIds.size !== validatedItemIds.size || !orderItems.every(item => validatedItemIds.has(item.id))) {
      setOrderItems(validatedOrderItems);
    }
  }, [validatedOrderItems, orderItems]);


  const subtotal = useMemo(() => {
    return validatedOrderItems.reduce((acc, item) => item.isFreebie ? acc : acc + (item.item.price * item.quantity), 0);
  }, [validatedOrderItems]);

  const discount = useMemo(() => {
    const finalTotal = validatedOrderItems.reduce((acc, item) => acc + (item.finalPrice * item.quantity), 0);
    return subtotal - finalTotal;
  }, [validatedOrderItems, subtotal]);

  const tax = useMemo(() => {
    if (!appSettings.isTaxEnabled) return 0;
    const preTaxTotal = validatedOrderItems.reduce((acc, item) => acc + (item.finalPrice * item.quantity), 0);
    return preTaxTotal * 0.11;
  }, [validatedOrderItems, appSettings.isTaxEnabled]);

  const total = useMemo(() => {
    const preTaxTotal = validatedOrderItems.reduce((acc, item) => acc + (item.finalPrice * item.quantity), 0);
    return preTaxTotal + tax;
  }, [validatedOrderItems, tax]);
  
  const handleApplyVoucher = useCallback((voucher: Voucher) => {
    setAppliedVoucher(voucher);
    setIsVoucherDialogOpen(false);
    toast({ title: 'Voucher berhasil diterapkan!' });
  }, [toast]);
  
  const handleSilentRemoveAndReset = useCallback(() => {
    setOrderItems(currentItems => {
        const itemsWithoutFreebies = currentItems.filter(item => !item.isFreebie);
        return itemsWithoutFreebies.map(item => ({ ...item, finalPrice: item.item.price }));
    });
    handleRemoveVoucher();
  }, [handleRemoveVoucher]);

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
      } else {
        return [...prevItems, { id: `order-item-${Date.now()}`, item, quantity: 1, finalPrice: item.price }];
      }
    });
  };
  
  const handleConfirmBundle = (bundle: ProductBundle, selections: OrderItem['selectedBundleProducts']) => {
    setOrderItems(prevItems => {
        return [
            ...prevItems,
            {
                id: `order-item-${Date.now()}`,
                item: bundle,
                quantity: 1,
                selectedBundleProducts: selections,
                finalPrice: bundle.price,
            }
        ];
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
      
      if (newQuantity > 0) {
          return prevItems.map((item) =>
              item.id === orderItemId ? { ...item, quantity: newQuantity } : item
          );
      } else {
          return prevItems.filter((item) => item.id !== orderItemId);
      }
    });
  };
  
  const handleRemoveItem = (orderItemId: string) => {
    setOrderItems((prevItems) => {
        const itemToRemove = prevItems.find(item => item.id === orderItemId);
        if (!itemToRemove) return prevItems;
        
        // If the removed item is a BOGO trigger, remove its corresponding freebies.
        if (appliedVoucher?.type === 'bogo' && itemToRemove.item.id === appliedVoucher.bogoBuyProductId) {
             handleSilentRemoveAndReset();
             return prevItems.filter((item) => item.id !== orderItemId);
        }

        return prevItems.filter((item) => item.id !== orderItemId);
    });
  }

  const handleClearOrder = () => {
    setOrderItems([]);
    handleRemoveVoucher();
  };
  
  const handleSuccess = (sale: Sale) => {
    setLastCompletedSale(sale);
    setIsSuccessOpen(true);
    handleClearOrder();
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
  
  const handleUpdateNotes = (notes: string) => {
    if (!editingNotesFor) return;
    setOrderItems(prev => {
        return prev.map(item => 
            item.id === editingNotesFor.id ? { ...item, notes } : item
        );
    });
    setEditingNotesFor(null);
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
