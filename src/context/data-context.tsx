'use client';

import React, { createContext, useContext, useState } from 'react';
import { Product, ProductBundle, Voucher, Sale, AppSettings } from '@/lib/types';
import { products as initialProducts, bundles as initialBundles, vouchers as initialVouchers, sales as initialSales } from '@/lib/data';

interface DataContextType {
    products: Product[];
    bundles: ProductBundle[];
    vouchers: Voucher[];
    sales: Sale[];
    appSettings: AppSettings;
    addProduct: (product: Product) => void;
    updateProduct: (id: string, updatedProduct: Product) => void;
    deleteProduct: (id: string) => void;
    addVoucher: (voucher: Voucher) => void;
    updateVoucher: (id: string, updatedVoucher: Voucher) => void;
    deleteVoucher: (id: string) => void;
    addBundle: (bundle: ProductBundle) => void;
    updateBundle: (id: string, updatedBundle: ProductBundle) => void;
    deleteBundle: (id: string) => void;
    toggleFavorite: (id: string, type: 'product' | 'bundle') => void;
    addSale: (sale: Sale) => void;
    setAppSettings: (settings: AppSettings | ((prev: AppSettings) => AppSettings)) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: React.ReactNode }) {
    const [products, setProducts] = useState<Product[]>(initialProducts);
    const [bundles, setBundles] = useState<ProductBundle[]>(initialBundles);
    const [vouchers, setVouchers] = useState<Voucher[]>(initialVouchers);
    const [sales, setSales] = useState<Sale[]>(initialSales);
    const [appSettings, setAppSettings] = useState<AppSettings>({ 
        isTaxEnabled: true,
        receipt: {
            headerText: 'Terima kasih atas kunjungan Anda!',
            footerText: 'Silakan datang kembali.',
            showLogo: true,
            showStoreAddress: true,
            showCashierName: true,
            showTimestamp: true,
            showPaymentMethod: true,
        }
    });

    const addProduct = (product: Product) => {
        setProducts(prev => [product, ...prev]);
    };

    const updateProduct = (id: string, updatedProduct: Product) => {
        setProducts(prev => prev.map(p => (p.id === id ? updatedProduct : p)));
    };

    const deleteProduct = (id: string) => {
        setProducts(prev => prev.filter(p => p.id !== id));
    };

    const addVoucher = (voucher: Voucher) => {
        setVouchers(prev => [voucher, ...prev]);
    }
    const updateVoucher = (id: string, updatedVoucher: Voucher) => {
        setVouchers(prev => prev.map(v => v.id === id ? updatedVoucher : v));
    }
    const deleteVoucher = (id: string) => {
        setVouchers(prev => prev.filter(v => v.id !== id));
    }

    const addBundle = (bundle: ProductBundle) => {
        setBundles(prev => [bundle, ...prev]);
    };
    const updateBundle = (id: string, updatedBundle: ProductBundle) => {
        setBundles(prev => prev.map(b => b.id === id ? updatedBundle : b));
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
    
    const addSale = (sale: Sale) => {
        setSales(prev => [sale, ...prev]);
         // Decrease stock
        sale.items.forEach(orderItem => {
            if (orderItem.item.type !== 'bundle') {
                updateProduct(orderItem.item.id, {
                    ...orderItem.item,
                    stock: orderItem.item.stock - orderItem.quantity
                });
            }
        });
    };

    const value = {
        products,
        bundles,
        vouchers,
        sales,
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
        setAppSettings,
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
