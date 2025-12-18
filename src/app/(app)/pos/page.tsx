"use client";

import { useState, useEffect } from 'react';
import { products as allProducts } from '@/lib/data';
import type { OrderItem, Product, Sale } from '@/lib/types';
import ProductGrid from '@/components/pos/product-grid';
import OrderSummary from '@/components/pos/order-summary';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import CheckoutDialog from '@/components/pos/checkout-dialog';
import PaymentSuccessDialog from '@/components/pos/payment-success-dialog';

export default function POSPage() {
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();

  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [lastCompletedSale, setLastCompletedSale] = useState<Sale | null>(null);
  const [isSuccessOpen, setIsSuccessOpen] = useState(false);

  useEffect(() => {
    if (lastCompletedSale) {
      setIsSuccessOpen(true);
    }
  }, [lastCompletedSale]);


  const handleProductSelect = (product: Product) => {
    if (product.stock <= 0) {
      toast({
        variant: "destructive",
        title: "Stok Habis",
        description: `${product.name} saat ini stoknya habis.`,
      });
      return;
    }

    setOrderItems((prevItems) => {
      const existingItem = prevItems.find((item) => item.product.id === product.id);
      if (existingItem) {
        if (existingItem.quantity >= product.stock) {
          toast({
            variant: "destructive",
            title: "Batas Stok",
            description: `Anda tidak dapat menambahkan lebih banyak ${product.name}.`,
          });
          return prevItems;
        }
        return prevItems.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prevItems, { product, quantity: 1 }];
    });
  };

  const updateQuantity = (productId: string, newQuantity: number) => {
    const product = allProducts.find(p => p.id === productId);
    if (!product) return;

    if (newQuantity > 0 && newQuantity <= product.stock) {
      setOrderItems((prevItems) =>
        prevItems.map((item) =>
          item.product.id === productId ? { ...item, quantity: newQuantity } : item
        )
      );
    } else if (newQuantity <= 0) {
        handleRemoveItem(productId)
    } else {
        toast({
            variant: "destructive",
            title: "Batas Stok",
            description: `Hanya tersedia ${product.stock} ${product.name}.`,
        });
    }
  };
  
  const handleRemoveItem = (productId: string) => {
    setOrderItems((prevItems) => prevItems.filter((item) => item.product.id !== productId));
  }

  const handleClearOrder = () => {
    setOrderItems([]);
  };

  const handleConfirmPayment = (paymentMethod: 'Cash' | 'Credit Card' | 'E-Wallet', paidAmount: number) => {
    const subtotal = orderItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
    const tax = subtotal * 0.11;
    const total = subtotal + tax;

    const newSale: Sale = {
      id: `sale-${Date.now()}`,
      timestamp: new Date(),
      items: orderItems,
      subtotal,
      tax,
      total,
      discount: 0,
      paymentMethod,
      cashierId: 'user-1',
      cashierName: 'Admin',
      paidAmount: paidAmount,
      change: paidAmount > total ? paidAmount - total : 0,
    };

    // In a real app, you would save this to a database
    console.log('Sale completed:', newSale);
    
    setLastCompletedSale(newSale);
    handleClearOrder();
    setIsCheckoutOpen(false);
  };


  const filteredProducts = allProducts.filter((product) =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const subtotal = orderItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const tax = subtotal * 0.11;
  const total = subtotal + tax;

  return (
    <>
      <div className="lg:grid lg:grid-cols-3 lg:gap-6 h-full flex flex-col">
        <div className="lg:col-span-2 h-full flex flex-col flex-1">
          <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                  placeholder="Cari produk..."
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
              />
          </div>
          <ProductGrid products={filteredProducts} onProductSelect={handleProductSelect} />
        </div>
        <div className="h-full mt-6 lg:mt-0">
          <OrderSummary 
              items={orderItems} 
              updateQuantity={updateQuantity} 
              onClear={handleClearOrder}
              onRemoveItem={handleRemoveItem}
              onCheckout={() => setIsCheckoutOpen(true)}
          />
        </div>
      </div>
      <CheckoutDialog
        isOpen={isCheckoutOpen}
        onOpenChange={setIsCheckoutOpen}
        items={orderItems}
        subtotal={subtotal}
        tax={tax}
        total={total}
        onConfirmPayment={handleConfirmPayment}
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
