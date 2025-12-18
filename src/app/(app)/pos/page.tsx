"use client";

import { useState } from 'react';
import { products as allProducts } from '@/lib/data';
import type { OrderItem, Product } from '@/lib/types';
import ProductGrid from '@/components/pos/product-grid';
import OrderSummary from '@/components/pos/order-summary';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function POSPage() {
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();

  const handleProductSelect = (product: Product) => {
    if (product.stock <= 0) {
      toast({
        variant: "destructive",
        title: "Out of Stock",
        description: `${product.name} is currently out of stock.`,
      });
      return;
    }

    setOrderItems((prevItems) => {
      const existingItem = prevItems.find((item) => item.product.id === product.id);
      if (existingItem) {
        if (existingItem.quantity >= product.stock) {
          toast({
            variant: "destructive",
            title: "Stock Limit Reached",
            description: `You cannot add more of ${product.name}.`,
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
            title: "Stock Limit Reached",
            description: `Only ${product.stock} of ${product.name} available.`,
        });
    }
  };
  
  const handleRemoveItem = (productId: string) => {
    setOrderItems((prevItems) => prevItems.filter((item) => item.product.id !== productId));
  }

  const handleClearOrder = () => {
    setOrderItems([]);
  };

  const filteredProducts = allProducts.filter((product) =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-10rem)]">
      <div className="lg:col-span-2 h-full flex flex-col">
        <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
                placeholder="Search products..."
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
        </div>
        <ProductGrid products={filteredProducts} onProductSelect={handleProductSelect} />
      </div>
      <div className="h-full">
        <OrderSummary 
            items={orderItems} 
            updateQuantity={updateQuantity} 
            onClear={handleClearOrder}
            onRemoveItem={handleRemoveItem}
        />
      </div>
    </div>
  );
}
