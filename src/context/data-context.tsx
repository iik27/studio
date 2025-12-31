
'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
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
    lastQueueNumber: number;
    addProduct: (product: Product) => void;
    updateProduct: (id: string, updatedProduct: Partial<Product>) => void;
    deleteProduct: (id: string) => void;
    addVoucher: (voucher: Omit<Voucher, 'id' | 'usageCount'>) => void;
    updateVoucher: (id: string, updatedVoucher: Partial<Omit<Voucher, 'id'>>) => void;
    deleteVoucher: (id: string) => void;
    addBundle: (bundle: Omit<ProductBundle, 'id' | 'type'>) => void;
    updateBundle: (id: string, updatedBundle: Partial<Omit<ProductBundle, 'id' | 'type'>>) => void;
    deleteBundle: (id: string) => void;
    toggleFavorite: (id: string, type: 'product' | 'bundle') => void;
    addSale: (sale: Omit<Sale, 'queueNumber'>) => Sale;
    refundSale: (saleId: string, reason: string) => { restoredItems: { name: string; quantity: number }[] } | null;
    setAppSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
    addOnlineOrder: (order: Omit<OnlineOrder, 'id'>) => void;
    updateOnlineOrderStatus: (orderId: string, newStatus: OnlineOrderStatus) => void;
    cancelOnlineOrder: (orderId: string, reason: string) => boolean;
    updateOrderItemNotes: (orderItemId: string, notes: string) => void;
    syncData: () => void;
    addUser: (user: Omit<User, 'id'>) => void;
    updateUser: (id: string, updatedUser: Partial<Omit<User, 'id' | 'avatar'>>) => void;
    getNextQueueNumber: () => number;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

// Helper function to get data from localStorage
const getFromLocalStorage = <T,>(key: string, defaultValue: T): T => {
    if (typeof window === 'undefined') {
        return defaultValue;
    }
    const storedValue = localStorage.getItem(key);
    if (storedValue) {
        try {
            const parsed = JSON.parse(storedValue);
            // Handle date revival for sales and online orders
             if ((key === 'sales' || key === 'onlineOrders') && Array.isArray(parsed)) {
                return parsed.map((item: any) => ({
                    ...item,
                    timestamp: new Date(item.timestamp),
                    estimatedFinishTime: item.estimatedFinishTime ? new Date(item.estimatedFinishTime) : undefined,
                })) as T;
            }
            return parsed;
        } catch (error) {
            console.error(`Error parsing localStorage key "${key}":`, error);
            return defaultValue;
        }
    }
    return defaultValue;
};

// Helper function to set data to localStorage
const setToLocalStorage = <T,>(key: string, value: T) => {
    if (typeof window !== 'undefined') {
        localStorage.setItem(key, JSON.stringify(value));
    }
};

const defaultAppSettings: AppSettings = {
    isTaxEnabled: true,
    autoPrintReceipt: false,
    refundPin: '1234',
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
        showQueueNumber: true,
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
    },
    paymentMethods: {
        cash: true,
        creditCard: true,
        ewallet: true,
        qris: true,
    }
};

export function DataProvider({ children }: { children: React.ReactNode }) {
    const [products, setProducts] = useState<Product[]>(() => getFromLocalStorage('products', initialProducts));
    const [bundles, setBundles] = useState<ProductBundle[]>(() => getFromLocalStorage('bundles', initialBundles));
    const [vouchers, setVouchers] = useState<Voucher[]>(() => getFromLocalStorage('vouchers', initialVouchers));
    const [sales, setSales] = useState<Sale[]>(() => getFromLocalStorage('sales', initialSales));
    const [onlineOrders, setOnlineOrders] = useState<OnlineOrder[]>(() => getFromLocalStorage('onlineOrders', initialOnlineOrders));
    const [users, setUsers] = useState<User[]>(() => getFromLocalStorage('users', initialUsers));
    const [lastQueueNumber, setLastQueueNumber] = useState<number>(() => getFromLocalStorage('lastQueueNumber', 0));
    const [appSettings, setAppSettings] = useState<AppSettings>(() => {
        const savedSettings = getFromLocalStorage('appSettings', defaultAppSettings);
        // Merge saved settings with defaults to ensure new properties are added
        return {
            ...defaultAppSettings,
            ...savedSettings,
            receipt: { ...defaultAppSettings.receipt, ...savedSettings.receipt },
            integrations: { ...defaultAppSettings.integrations, ...savedSettings.integrations },
            paymentGateway: { ...defaultAppSettings.paymentGateway, ...savedSettings.paymentGateway },
            paymentMethods: { ...defaultAppSettings.paymentMethods, ...savedSettings.paymentMethods },
        };
    });

    // Effects to save state to localStorage
    useEffect(() => { setToLocalStorage('products', products); }, [products]);
    useEffect(() => { setToLocalStorage('bundles', bundles); }, [bundles]);
    useEffect(() => { setToLocalStorage('vouchers', vouchers); }, [vouchers]);
    useEffect(() => { setToLocalStorage('sales', sales); }, [sales]);
    useEffect(() => { setToLocalStorage('onlineOrders', onlineOrders); }, [onlineOrders]);
    useEffect(() => { setToLocalStorage('appSettings', appSettings); }, [appSettings]);
    useEffect(() => { setToLocalStorage('users', users); }, [users]);
    useEffect(() => { setToLocalStorage('lastQueueNumber', lastQueueNumber); }, [lastQueueNumber]);


    const addProduct = (product: Product) => {
        setProducts(prev => [product, ...prev]);
    };

    const updateProduct = useCallback((id: string, updatedProduct: Partial<Product>) => {
        setProducts(prev => prev.map(p => (p.id === id ? { ...p, ...updatedProduct } : p)));
    }, []);

    const deleteProduct = (id: string) => {
        setBundles(prevBundles => 
            prevBundles.map(bundle => {
                const newChoiceCategories = bundle.choiceCategories.map(category => ({
                    ...category,
                    productIds: category.productIds.filter(prodId => prodId !== id),
                }));
                return { ...bundle, choiceCategories: newChoiceCategories };
            })
        );
        setProducts(prev => prev.filter(p => p.id !== id));
    };

    const addVoucher = (voucher: Omit<Voucher, 'id' | 'usageCount'>) => {
        setVouchers(prev => [{...voucher, id: `vouch-${Date.now()}`, usageCount: 0}, ...prev]);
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
    
    const reduceStock = useCallback((items: OrderItem[]) => {
        setProducts(currentProducts => {
            const productsToUpdate = new Map<string, number>();

            items.forEach(orderItem => {
                if (orderItem.isFreebie) return;
                
                const processItem = (productId: string, quantity: number) => {
                    productsToUpdate.set(productId, (productsToUpdate.get(productId) || 0) + quantity);
                };

                if (orderItem.item.type === 'product') {
                    processItem(orderItem.item.id, orderItem.quantity);
                } else if (orderItem.item.type === 'bundle' && orderItem.selectedBundleProducts) {
                    Object.values(orderItem.selectedBundleProducts).forEach(category => {
                        Object.values(category).forEach(({ product: bundledProduct, quantity }) => {
                            processItem(bundledProduct.id, quantity * orderItem.quantity);
                        });
                    });
                }
            });

            return currentProducts.map(p => {
                if (productsToUpdate.has(p.id)) {
                    return { ...p, stock: p.stock - productsToUpdate.get(p.id)! };
                }
                return p;
            });
        });
    }, []);

    const getNextQueueNumber = useCallback(() => {
        const nextNumber = lastQueueNumber >= 999 ? 1 : lastQueueNumber + 1;
        setLastQueueNumber(nextNumber);
        return nextNumber;
    }, [lastQueueNumber]);

    const addSale = useCallback((saleData: Omit<Sale, 'queueNumber'>): Sale => {
        const newSale: Sale = { ...saleData, queueNumber: getNextQueueNumber() };
        setSales(prev => [newSale, ...prev]);
        reduceStock(newSale.items);

        // Increment voucher usage count if applicable
        if (newSale.appliedVoucherCode) {
            setVouchers(prev => prev.map(v => 
                (v.code === newSale.appliedVoucherCode && v.usageLimit)
                ? { ...v, usageCount: v.usageCount + 1 } 
                : v
            ));
        }

        return newSale;
    }, [reduceStock, getNextQueueNumber]);
    
    const restoreStock = useCallback((items: OrderItem[]) => {
        let restoredItems: { name: string; quantity: number }[] = [];
        setProducts(currentProducts => {
            const productsToUpdate = new Map<string, number>();

             items.forEach(orderItem => {
                const processItem = (productId: string, quantity: number, productName: string) => {
                    productsToUpdate.set(productId, (productsToUpdate.get(productId) || 0) + quantity);
                    const existingRestored = restoredItems.find(i => i.name === productName);
                    if (existingRestored) {
                        existingRestored.quantity += quantity;
                    } else {
                        restoredItems.push({ name: productName, quantity: quantity });
                    }
                };

                if (orderItem.item.type === 'product') {
                    processItem(orderItem.item.id, orderItem.quantity, orderItem.item.name);
                } else if (orderItem.item.type === 'bundle' && orderItem.selectedBundleProducts) {
                    Object.values(orderItem.selectedBundleProducts).forEach(category => {
                        Object.values(category).forEach(({ product: bundledProduct, quantity }) => {
                            processItem(bundledProduct.id, quantity * orderItem.quantity, bundledProduct.name);
                        });
                    });
                }
            });
            
             return currentProducts.map(p => {
                if (productsToUpdate.has(p.id)) {
                    return { ...p, stock: p.stock + productsToUpdate.get(p.id)! };
                }
                return p;
            });
        });
        return restoredItems;
    }, []);


    const refundSale = useCallback((saleId: string, reason: string) => {
        let saleToRefund: Sale | undefined;
        
        const saleExists = sales.some(s => s.id === saleId && s.status !== 'Refunded');
        if (!saleExists) return null;

        let restoredItems: { name: string; quantity: number }[] = [];

        const updatedSales = sales.map(sale => {
            if (sale.id === saleId) {
                saleToRefund = sale;
                restoredItems = restoreStock(sale.items);
                // Decrement voucher usage count if applicable
                if (sale.appliedVoucherCode) {
                    setVouchers(prev => prev.map(v => 
                        v.code === sale.appliedVoucherCode && v.usageCount > 0
                        ? { ...v, usageCount: v.usageCount - 1 } 
                        : v
                    ));
                }
                return { ...sale, status: 'Refunded' as const, refundReason: reason };
            }
            return sale;
        });

        if (saleToRefund) {
            setSales(updatedSales);
            
            const onlineOrderExists = onlineOrders.some(o => o.id === saleId);
            if (onlineOrderExists) {
                setOnlineOrders(prev => prev.map(o => o.id === saleId ? { ...o, status: 'Dibatalkan', cancellationReason: `Di-refund: ${reason}` } : o));
            }

            return { restoredItems };
        }
        return null;
    }, [sales, onlineOrders, restoreStock]);

    const addOnlineOrder = useCallback((order: Omit<OnlineOrder, 'id'>) => {
        const newOrder: OnlineOrder = {
            ...order,
            id: `online-${Date.now()}`
        };
        setOnlineOrders(prev => [newOrder, ...prev]);
    }, []);

    const updateOnlineOrderStatus = useCallback((orderId: string, newStatus: OnlineOrderStatus) => {
        const order = onlineOrders.find(o => o.id === orderId);
        if (!order || order.status === newStatus) return;
        
        if (newStatus === 'Selesai' && order.status !== 'Selesai') {
            const newSaleData: Omit<Sale, 'queueNumber'> = {
                id: order.id,
                timestamp: order.timestamp,
                items: order.items,
                subtotal: order.total, 
                tax: 0, 
                discount: 0,
                total: order.total,
                paymentMethod: 'QRIS', // Defaulting online orders to QRIS/E-Wallet
                cashierId: 'online',
                cashierName: order.source,
                status: 'Completed',
                shiftId: 'SHIFT-ONLINE',
                shiftLabel: 'Online',
            };
            addSale(newSaleData);
        }
        
        setOnlineOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
    }, [onlineOrders, addSale]);
    
    const cancelOnlineOrder = useCallback((orderId: string, reason: string) => {
        const orderToCancel = onlineOrders.find(o => o.id === orderId);
        if (!orderToCancel || orderToCancel.status === 'Selesai' || orderToCancel.status === 'Dibatalkan') {
            return false;
        }

        // Only restore stock if it has been prepared
        if (orderToCancel.status === 'Disiapkan') {
            restoreStock(orderToCancel.items);
        }
        
        setOnlineOrders(prev => prev.map(o => 
            o.id === orderId ? { ...o, status: 'Dibatalkan', cancellationReason: reason } : o
        ));
        
        return true;
    }, [onlineOrders, restoreStock]);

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
        setUsers(initialUsers);
        console.log("Data Sync Requested - For demo, only products, bundles, vouchers, and users are reset.");
      }, []);

    const addUser = (user: Omit<User, 'id'>) => {
        const newUser = { ...user, id: `user-${Date.now()}` };
        setUsers(prev => [...prev, newUser]);
    };

    const updateUser = (id: string, updatedUser: Partial<Omit<User, 'id' | 'avatar'>>) => {
        setUsers(prev => prev.map(u => u.id === id ? { ...u, ...updatedUser } : u));
    }

    const value = {
        products,
        bundles,
        vouchers,
        sales,
        onlineOrders,
        users,
        appSettings,
        lastQueueNumber,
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
        addUser,
        updateUser,
        getNextQueueNumber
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
