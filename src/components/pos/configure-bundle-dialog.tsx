'use client';

import { useState, useMemo, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ProductBundle, Product, BundleChoiceCategory } from '@/lib/types';
import { useData } from '@/context/data-context';
import { Label } from '../ui/label';
import { ScrollArea } from '../ui/scroll-area';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { AlertCircle, Minus, Plus } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '../ui/badge';
import { cn } from '@/lib/utils';

type Selections = {
  [choiceCategoryId: string]: {
    [productId: string]: {
      product: Product;
      quantity: number;
    };
  };
};

interface ConfigureBundleDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  bundle: ProductBundle;
  onConfirm: (bundle: ProductBundle, selections: Selections) => void;
}

export default function ConfigureBundleDialog({
  isOpen,
  onOpenChange,
  bundle,
  onConfirm,
}: ConfigureBundleDialogProps) {
  const [selections, setSelections] = useState<Selections>({});
  const { toast } = useToast();
  const { products: allProducts } = useData();

  useEffect(() => {
    // Reset state when a new bundle is opened
    if (isOpen) {
      setSelections({});
    }
  }, [isOpen, bundle]);

  const choiceCategoriesWithOptions = useMemo(() => {
    return bundle.choiceCategories.map(cat => ({
      ...cat,
      products: allProducts.filter(p => cat.productIds.includes(p.id)),
    }));
  }, [bundle, allProducts]);

  const totalSelectedInCategory = (categoryId: string) => {
    return Object.values(selections[categoryId] || {}).reduce(
      (sum, { quantity }) => sum + quantity,
      0
    );
  };
  
  const handleQuantityChange = (categoryId: string, product: Product, change: 1 | -1) => {
    const currentQuantity = selections[categoryId]?.[product.id]?.quantity || 0;
    const newQuantity = currentQuantity + change;

    if (change > 0) {
      const totalSelected = totalSelectedInCategory(categoryId);
      const category = choiceCategoriesWithOptions.find(c => c.id === categoryId);
      if (totalSelected >= (category?.maxSelection || 0)) {
        toast({
          variant: 'destructive',
          title: 'Pilihan Maksimal Tercapai',
          description: `Anda hanya dapat memilih total ${category?.maxSelection} item untuk kategori ini.`,
        });
        return;
      }
      if (newQuantity > product.stock) {
        toast({
            variant: 'destructive',
            title: 'Stok Tidak Cukup',
            description: `Hanya tersisa ${product.stock} ${product.name}.`,
        });
        return;
      }
    }
    
    setSelections(prev => {
        const newCategorySelections = { ...(prev[categoryId] || {}) };
        if (newQuantity > 0) {
            newCategorySelections[product.id] = { product, quantity: newQuantity };
        } else {
            delete newCategorySelections[product.id];
        }
        return {
            ...prev,
            [categoryId]: newCategorySelections,
        };
    });
  };

  const isConfigurationValid = useMemo(() => {
    return choiceCategoriesWithOptions.every(cat => {
      const numSelected = totalSelectedInCategory(cat.id);
      return numSelected >= cat.minSelection && numSelected <= cat.maxSelection;
    });
  }, [selections, choiceCategoriesWithOptions]);

  const handleConfirmClick = () => {
    if (isConfigurationValid) {
      onConfirm(bundle, selections);
      setSelections({}); // Reset for next time
    } else {
      toast({
        variant: 'destructive',
        title: 'Konfigurasi Belum Selesai',
        description: 'Harap penuhi semua pilihan yang diperlukan.',
      });
    }
  };
  
  const handleClose = (open: boolean) => {
    if (!open) {
      setSelections({});
    }
    onOpenChange(open);
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Konfigurasi Paket: {bundle.name}</DialogTitle>
          <DialogDescription>{bundle.description}</DialogDescription>
        </DialogHeader>
        <ScrollArea className="max-h-[60vh] -mx-6 px-6">
            <div className="space-y-6 py-4">
            {choiceCategoriesWithOptions.map(category => {
                const selectedCount = totalSelectedInCategory(category.id);
                const isComplete = selectedCount >= category.minSelection;
                const atMax = selectedCount >= category.maxSelection;
                return (
                <div key={category.id} className="space-y-3">
                    <div className="flex justify-between items-center">
                    <h3 className="font-semibold text-lg">{category.title}</h3>
                    <Badge variant={isComplete ? 'default' : 'secondary'}>
                        Pilihan: {selectedCount} / {category.maxSelection} (min. {category.minSelection})
                    </Badge>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {category.products.map(product => {
                      const isOutOfStock = product.stock <= 0;
                      const selectedQuantity = selections[category.id]?.[product.id]?.quantity || 0;
                      return (
                        <div key={product.id} className={cn("flex items-center space-x-3 rounded-md border p-3", isOutOfStock && "bg-muted/50 opacity-60")}>
                            <div className="flex-grow">
                                <Label htmlFor={`item-${category.id}-${product.id}`} className={cn(isOutOfStock ? "cursor-not-allowed" : "")}>
                                    <div className="flex justify-between items-center">
                                    <span>{product.name}</span>
                                    {isOutOfStock && <Badge variant="destructive" className="text-xs">Habis</Badge>}
                                    </div>
                                    <p className="text-sm text-muted-foreground">{formatCurrency(product.price)}</p>
                                </Label>
                            </div>
                            <div className="flex items-center gap-2">
                                <Button
                                    variant="outline" size="icon" className="h-6 w-6"
                                    onClick={() => handleQuantityChange(category.id, product, -1)}
                                    disabled={selectedQuantity === 0}
                                >
                                    <Minus className="h-3 w-3" />
                                </Button>
                                <span className="w-5 text-center text-sm font-medium">{selectedQuantity}</span>
                                <Button
                                    variant="outline" size="icon" className="h-6 w-6"
                                    onClick={() => handleQuantityChange(category.id, product, 1)}
                                    disabled={isOutOfStock || atMax}
                                >
                                    <Plus className="h-3 w-3" />
                                </Button>
                            </div>
                        </div>
                      )
                    })}
                    </div>
                </div>
                );
            })}
            </div>
        </ScrollArea>
        <DialogFooter className="flex-col sm:flex-row items-center gap-4">
            {isConfigurationValid ? (
              <div className="text-lg font-bold">
                  Total Paket: {formatCurrency(bundle.price)}
              </div>
            ) : (
                 <Alert variant="destructive" className="text-left w-full">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Perhatian</AlertTitle>
                    <AlertDescription>
                        Anda harus memenuhi jumlah pilihan minimum untuk setiap kategori sebelum dapat melanjutkan.
                    </AlertDescription>
                </Alert>
            )}
          <div className="flex w-full sm:w-auto justify-end gap-2">
            <Button variant="outline" onClick={() => handleClose(false)}>Batal</Button>
            <Button onClick={handleConfirmClick} disabled={!isConfigurationValid}>
              Tambahkan ke Pesanan
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
