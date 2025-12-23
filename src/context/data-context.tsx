
'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import { Product, ProductBundle, Voucher, Sale, AppSettings, OnlineOrder, OnlineOrderStatus, OrderItem, User } from '@/lib/types';
import { 
    products as initialProducts, 
    bundles as initialBundles, 
    vouchers as initialVouchers, 
    sales as initialSales,
    onlineOrders as initialOnlineOrders,
    users as initialUsers
} from '@/lib/data';

interface DataContextType {
    products: Product[];
    bundles: ProductBundle[];
    vouchers: Voucher[];
    sales: Sale[];
    onlineOrders: OnlineOrder[];
    users: User[];
    appSettings: AppSettings;
    addProduct: (product: Product) => void;
    updateProduct: (id: string, updatedProduct: Partial<Product>) => void;
    deleteProduct: (id: string) => void;
    addVoucher: (voucher: Omit<Voucher, 'id'>) => void;
    updateVoucher: (id: string, updatedVoucher: Partial<Omit<Voucher, 'id'>>) => void;
    deleteVoucher: (id: string) => void;
    addBundle: (bundle: Omit<ProductBundle, 'id' | 'type'>) => void;
    updateBundle: (id: string, updatedBundle: Partial<Omit<ProductBundle, 'id' | 'type'>>) => void;
    deleteBundle: (id: string) => void;
    toggleFavorite: (id: string, type: 'product' | 'bundle') => void;
    addSale: (sale: Sale) => void;
    refundSale: (saleId: string, reason: string) => { restoredItems: { name: string; quantity: number }[] } | null;
    setAppSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
    addOnlineOrder: (order: Omit<OnlineOrder, 'id'>) => void;
    updateOnlineOrderStatus: (orderId: string, newStatus: OnlineOrderStatus) => void;
    cancelOnlineOrder: (orderId: string, reason: string) => boolean;
    updateOrderItemNotes: (orderItemId: string, notes: string) => void;
    syncData: () => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: React.ReactNode }) {
    const [products, setProducts] = useState<Product[]>(initialProducts);
    const [bundles, setBundles] = useState<ProductBundle[]>(initialBundles);
    const [vouchers, setVouchers] = useState<Voucher[]>(initialVouchers);
    const [sales, setSales] = useState<Sale[]>(initialSales);
    const [onlineOrders, setOnlineOrders] = useState<OnlineOrder[]>(initialOnlineOrders);
    const [users, setUsers] = useState<User[]>(initialUsers);
    const [appSettings, setAppSettings] = useState<AppSettings>({ 
        isTaxEnabled: true,
        autoPrintReceipt: true,
        receipt: {
            storeName: 'Nama Toko Anda',
            storeAddress: 'Jalan Contoh No. 123, Kota Contoh',
            logoUrl: '',
            headerText: 'Terima kasih atas kunjungan Anda!',
            footerText: 'Silakan datang kembali.',
            showLogo: true,
            showStoreAddress: true,
            showCashierName: true,
            showTimestamp: true,
            showPaymentMethod: true,
        },
        integrations: {
            gofood: {
                isActive: false,
                webhookUrl: 'https://app.kasirin.com/api/webhooks/gofood',
                secretKey: '',
            },
            grabfood: {
                isActive: false,
                webhookUrl: 'https://app.kasirin.com/api/webhooks/grabfood',
                secretKey: '',
            },
            web: {
                isActive: true,
                webhookUrl: 'https://app.kasirin.com/api/webhooks/web',
                secretKey: '',
            }
        },
        paymentGateway: {
            isActive: false,
            provider: 'midtrans',
            publicKey: '',
            secretKey: '',
        }
    });

    const addProduct = (product: Product) => {
        setProducts(prev => [product, ...prev]);
    };

    const updateProduct = useCallback((id: string, updatedProduct: Partial<Product>) => {
        setProducts(prev => prev.map(p => (p.id === id ? { ...p, ...updatedProduct } : p)));
    }, []);

    const deleteProduct = (id: string) => {
        // First, update bundles that might contain this product
        setBundles(prevBundles => 
            prevBundles.map(bundle => {
                const newChoiceCategories = bundle.choiceCategories.map(category => ({
                    ...category,
                    productIds: category.productIds.filter(prodId => prodId !== id),
                }));
                return { ...bundle, choiceCategories: newChoiceCategories };
            })
        );
        // Then, remove the product itself
        setProducts(prev => prev.filter(p => p.id !== id));
    };

    const addVoucher = (voucher: Omit<Voucher, 'id'>) => {
        setVouchers(prev => [{...voucher, id: `vouch-${Date.now()}`}, ...prev]);
    }
    const updateVoucher = (id: string, updatedVoucher: Partial<Omit<Voucher, 'id'>>) => {
        setVouchers(prev => prev.map(v => v.id === id ? { ...v, ...updatedVoucher } : v));
    }
    const deleteVoucher = (id: string) => {
        setVouchers(prev => prev.filter(v => v.id !== id));
    }

    const addBundle = (bundle: Omit<ProductBundle, 'id' | 'type'>) => {
        const newBundle: ProductBundle = {
            ...bundle,
            id: `bundle-${Date.now()}`,
            type: 'bundle',
            choiceCategories: bundle.choiceCategories.map(c => ({...c, id: `choice-cat-${Date.now()}-${Math.random()}`}))
        };
        setBundles(prev => [newBundle, ...prev]);
    };
    const updateBundle = (id: string, updatedBundle: Partial<Omit<ProductBundle, 'id' | 'type'>>) => {
        setBundles(prev => prev.map(b => b.id === id ? { ...b, ...updatedBundle, id: b.id, type: 'bundle' } : b));
    };
    const deleteBundle = (id: string) => {
        setBundles(prev => prev.filter(b => b.id !== id));
    }

    const toggleFavorite = (id: string, type: 'product' | 'bundle') => {
        if (type === 'product') {
            setProducts(prev => prev.map(p => p.id === id ? { ...p, isFavorite: !p.isFavorite } : p));
        } else {
            setBundles(prev => prev.map(b => b.id === id ? { ...b, isFavorite: !b.isFavorite } : b));
        }
    };
    
    const addSale = useCallback((sale: Sale) => {
        setSales(prev => [sale, ...prev]);
    }, []);

    const reduceStock = useCallback((items: OrderItem[]) => {
        items.forEach(orderItem => {
            if (orderItem.isFreebie) return;
            if (orderItem.item.type === 'product') {
                updateProduct(orderItem.item.id, { stock: products.find(p => p.id === orderItem.item.id)!.stock - orderItem.quantity });
            } else if (orderItem.item.type === 'bundle' && orderItem.selectedBundleProducts) {
                Object.values(orderItem.selectedBundleProducts).forEach(category => {
                    Object.values(category).forEach(({ product: bundledProduct, quantity }) => {
                        updateProduct(bundledProduct.id, { stock: products.find(p => p.id === bundledProduct.id)!.stock - (quantity * orderItem.quantity) });
                    });
                });
            }
        });
    }, [products, updateProduct]);
    
    const restoreStock = useCallback((items: OrderItem[]) => {
      let restoredItems: { name: string; quantity: number }[] = [];
        
        items.forEach(orderItem => {
            // Restore stock for ALL items, including freebies
            if (orderItem.item.type === 'product') {
                const product = products.find(p => p.id === orderItem.item.id);
                if (product) {
                    updateProduct(orderItem.item.id, { stock: product.stock + orderItem.quantity });
                    restoredItems.push({ name: product.name, quantity: orderItem.quantity });
                }
            } else if (orderItem.item.type === 'bundle' && orderItem.selectedBundleProducts) {
                Object.values(orderItem.selectedBundleProducts).forEach(category => {
                    Object.values(category).forEach(({ product: bundledProduct, quantity }) => {
                         const originalProduct = products.find(p => p.id === bundledProduct.id);
                         if (originalProduct) {
                            const restoredQuantity = quantity * orderItem.quantity;
                            updateProduct(originalProduct.id, { stock: originalProduct.stock + restoredQuantity });
                            restoredItems.push({ name: originalProduct.name, quantity: restoredQuantity });
                         }
                    });
                });
            }
        });
        return restoredItems;
    }, [products, updateProduct]);

    const refundSale = useCallback((saleId: string, reason: string) => {
        let saleToRefund: Sale | undefined;
        
        const saleExists = sales.some(s => s.id === saleId && s.status !== 'Refunded');
        if (!saleExists) return null;

        const updatedSales = sales.map(sale => {
            if (sale.id === saleId) {
                saleToRefund = sale;
                return { ...sale, status: 'Refunded' as const, refundReason: reason };
            }
            return sale;
        });

        if (saleToRefund) {
            setSales(updatedSales);
            const restoredItems = restoreStock(saleToRefund.items);
            
            // Also update the original online order if it exists
            const onlineOrderExists = onlineOrders.some(o => o.id === saleId);
            if (onlineOrderExists) {
                setOnlineOrders(prev => prev.map(o => o.id === saleId ? { ...o, status: 'Dibatalkan', cancellationReason: `Di-refund: ${reason}` } : o));
            }

            return { restoredItems };
        }
        return null;
    }, [sales, onlineOrders, restoreStock]);

    const addOnlineOrder = (order: Omit<OnlineOrder, 'id'>) => {
        const newOrder: OnlineOrder = {
            ...order,
            id: `online-${Date.now()}`
        };
        setOnlineOrders(prev => [newOrder, ...prev]);
    };

    const updateOnlineOrderStatus = useCallback((orderId: string, newStatus: OnlineOrderStatus) => {
        const order = onlineOrders.find(o => o.id === orderId);
        if (!order || order.status === newStatus) return;
        
        // If order is completed, create a corresponding sale record and reduce stock
        if (newStatus === 'Selesai' && order.status !== 'Selesai') {
            const newSale: Sale = {
                id: order.id,
                timestamp: order.timestamp,
                items: order.items,
                subtotal: order.total, // Assuming online order total is pre-tax and pre-discount from platform
                tax: 0, // Assuming tax is handled by platform
                discount: 0, // Assuming discounts are handled by platform
                total: order.total,
                paymentMethod: 'E-Wallet', // Default for online orders
                cashierId: 'online',
                cashierName: order.source,
                status: 'Completed',
            };
            addSale(newSale);
            reduceStock(order.items); // Stock is reduced only when sale is confirmed as completed
        }
        
        // Update the status of the online order
        setOnlineOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
    }, [onlineOrders, addSale, reduceStock]);
    
    const cancelOnlineOrder = useCallback((orderId: string, reason: string) => {
        const orderToCancel = onlineOrders.find(o => o.id === orderId);
        if (!orderToCancel || orderToCancel.status === 'Selesai' || orderToCancel.status === 'Dibatalkan') {
            return false;
        }

        // Stock is reduced at 'Selesai' state. If an order is cancelled before that,
        // no stock adjustment is needed. The `refundSale` function handles stock restoration for completed & refunded orders.
        
        setOnlineOrders(prev => prev.map(o => 
            o.id === orderId ? { ...o, status: 'Dibatalkan', cancellationReason: reason } : o
        ));
        
        return true;
    }, [onlineOrders]);

    const updateOrderItemNotes = (orderItemId: string, notes: string) => {
        // This function will be implemented on the page level
        // since the order items are managed by the POS page's local state.
    };

    const syncData = useCallback(() => {
        // In a real app, this would fetch from an API.
        // For this demo, we just reset to the initial state.
        setProducts(initialProducts);
        setBundles(initialBundles);
        setVouchers(initialVouchers);
      }, []);

    const value = {
        products,
        bundles,
        vouchers,
        sales,
        onlineOrders,
        users,
        appSettings,
        addProduct,
        updateProduct,
        deleteProduct,
        addVoucher,
        updateVoucher,
        deleteVoucher,
        addBundle,
        updateBundle,
        deleteBundle,
        toggleFavorite,
        addSale,
        refundSale,
        setAppSettings,
        addOnlineOrder,
        updateOnlineOrderStatus,
        cancelOnlineOrder,
        updateOrderItemNotes,
        syncData,
    };

    return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
    const context = useContext(DataContext);
    if (context === undefined) {
        throw new Error('useData must be used within a DataProvider');
    }
    return context;
}
