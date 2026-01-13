
'use client';

import { create } from 'zustand';
import { Product, ProductBundle, OrderItem, Voucher } from '@/lib/types';
import { useData } from '@/context/data-context';

// Define the state structure
interface OrderState {
  orderItems: OrderItem[];
  appliedVoucher: Voucher | null;
  actions: OrderActions;
}

// Define the actions
interface OrderActions {
  addItem: (item: Product | ProductBundle, selectedBundleProducts?: OrderItem['selectedBundleProducts']) => string | void; // Returns error message or nothing
  updateQuantity: (orderItemId: string, newQuantity: number) => string | void; // Returns error message or nothing
  removeItem: (orderItemId: string) => void;
  clearOrder: () => void;
  applyVoucher: (voucher: Voucher) => void;
  removeVoucher: () => void;
  updateNotes: (orderItemId: string, notes: string) => void;
}

const useOrderStore = create<OrderState>((set, get) => ({
  orderItems: [],
  appliedVoucher: null,
  actions: {
    addItem: (item, selectedBundleProducts) => {
      let errorMessage: string | void = undefined;
      set(state => {
        const existingItem = !selectedBundleProducts && item.type === 'product'
          ? state.orderItems.find(i => i.item.id === item.id && !i.notes && !i.isFreebie)
          : null;

        let newItems;
        if (existingItem) {
          if ('stock' in existingItem.item && existingItem.quantity >= existingItem.item.stock) {
            errorMessage = `Anda tidak dapat menambahkan lebih banyak ${item.name}.`;
            return {}; // No change
          }
          newItems = state.orderItems.map(i =>
            i.id === existingItem.id ? { ...i, quantity: i.quantity + 1 } : i
          );
        } else {
          const newOrderItem: OrderItem = {
            id: `order-item-${Date.now()}`,
            item: item,
            quantity: 1,
            finalPrice: item.price,
            ...(selectedBundleProducts && { selectedBundleProducts }),
          };
          newItems = [...state.orderItems, newOrderItem];
        }
        return { orderItems: newItems };
      });
      return errorMessage;
    },
    updateQuantity: (orderItemId, newQuantity) => {
        let errorMessage: string | void = undefined;
        set(state => {
            const targetItem = state.orderItems.find(item => item.id === orderItemId);
            if (!targetItem || targetItem.isFreebie) return {};

            if (targetItem.item.type === 'product') {
                const { products } = useData.getState();
                const productDetails = products.find(p => p.id === targetItem.item.id);
                if (productDetails && newQuantity > productDetails.stock) {
                    errorMessage = `Hanya tersedia ${productDetails.stock} ${productDetails.name}.`;
                    return {};
                }
            }
            
            // This logic needs access to the full products list to check bundle item stock.
            // For now, we only check for single products. Bundle stock check happens on add.

            if (newQuantity > 0) {
                return {
                    orderItems: state.orderItems.map(item =>
                        item.id === orderItemId ? { ...item, quantity: newQuantity } : item
                    ),
                };
            }
            return {};
        });
        
        return errorMessage;
    },
    removeItem: (orderItemId) => {
      set(state => ({
        orderItems: state.orderItems.filter(item => item.id !== orderItemId)
      }));
    },
    clearOrder: () => {
      set({ orderItems: [], appliedVoucher: null });
    },
    applyVoucher: (voucher) => {
      set({ appliedVoucher: voucher });
    },
    removeVoucher: () => {
      set({ appliedVoucher: null });
    },
    updateNotes: (orderItemId, notes) => {
      set(state => ({
        orderItems: state.orderItems.map(item =>
          item.id === orderItemId ? { ...item, notes } : item
        ),
      }));
    },
  },
}));

// Named hooks for convenience
export const useOrderItems = () => useOrderStore(state => state.orderItems);
export const useOrderVoucher = () => useOrderStore(state => state.appliedVoucher);
export const useOrderActions = () => useOrderStore(state => state.actions);

export default useOrderStore;
