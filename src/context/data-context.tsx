'use client';

import React, { createContext, useContext, useState } from 'react';
import { Product, ProductBundle, Voucher, Sale } from '@/lib/types';
import { products as initialProducts, bundles as initialBundles, vouchers as initialVouchers, sales as initialSales } from '@/lib/data';

interface AppSettings {
    isTaxEnabled: boolean;
}

interface DataContextType {
    products: Product[];
    bundles: ProductBundle[];
    vouchers: Voucher[];
    sales: Sale[];
    appSettings: AppSettings;
    addProduct: (product: Product) => void;
    updateProduct: (id: string, updatedProduct: Product) => void;
    deleteProduct: (id: string) => void;
    toggleFavorite: (id: string, type: 'product' | 'bundle') => void;
    addSale: (sale: Sale) => void;
    setAppSettings: (settings: AppSettings) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: React.ReactNode }) {
    const [products, setProducts] = useState<Product[]>(initialProducts);
    const [bundles, setBundles] = useState<ProductBundle[]>(initialBundles);
    const [vouchers, setVouchers] = useState<Voucher[]>(initialVouchers);
    const [sales, setSales] = useState<Sale[]>(initialSales);
    const [appSettings, setAppSettings] = useState<AppSettings>({ isTaxEnabled: true });

    const addProduct = (product: Product) => {
        setProducts(prev => [product, ...prev]);
    };

    const updateProduct = (id: string, updatedProduct: Product) => {
        setProducts(prev => prev.map(p => (p.id === id ? updatedProduct : p)));
    };

    const deleteProduct = (id: string) => {
        setProducts(prev => prev.filter(p => p.id !== id));
    };

    const toggleFavorite = (id: string, type: 'product' | 'bundle') => {
        if (type === 'product') {
            setProducts(prev => prev.map(p => p.id === id ? { ...p, isFavorite: !p.isFavorite } : p));
        } else {
            setBundles(prev => prev.map(b => b.id === id ? { ...b, isFavorite: !b.isFavorite } : b));
        }
    };
    
    const addSale = (sale: Sale) => {
        setSales(prev => [sale, ...prev]);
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
