'use client';

import { useState, useMemo } from 'react';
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
import { products as allProducts } from '@/lib/data';
import { Checkbox } from '../ui/checkbox';
import { Label } from '../ui/label';
import { ScrollArea } from '../ui/scroll-area';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { AlertCircle } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '../ui/badge';

interface ConfigureBundleDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  bundle: ProductBundle;
  onConfirm: (bundle: ProductBundle, selections: { [choiceCategoryId: string]: Product[] }) => void;
}

export default function ConfigureBundleDialog({
  isOpen,
  onOpenChange,
  bundle,
  onConfirm,
}: ConfigureBundleDialogProps) {
  const [selections, setSelections] = useState<{ [choiceCategoryId: string]: Product[] }>({});
  const { toast } = useToast();

  const choiceCategoriesWithOptions = useMemo(() => {
    return bundle.choiceCategories.map(cat => ({
      ...cat,
      products: allProducts.filter(p => cat.productIds.includes(p.id)),
    }));
  }, [bundle]);

  const handleSelectionChange = (category: BundleChoiceCategory, product: Product, checked: boolean) => {
    setSelections(prev => {
      const currentCategorySelections = prev[category.id] || [];
      let newCategorySelections: Product[];

      if (checked) {
        if (currentCategorySelections.length >= category.maxSelection) {
          toast({
            variant: 'destructive',
            title: 'Pilihan Maksimal Tercapai',
            description: `Anda hanya dapat memilih ${category.maxSelection} item untuk "${category.title}".`,
          });
          return prev;
        }
        newCategorySelections = [...currentCategorySelections, product];
      } else {
        newCategorySelections = currentCategorySelections.filter(p => p.id !== product.id);
      }
      return { ...prev, [category.id]: newCategorySelections };
    });
  };

  const isConfigurationValid = useMemo(() => {
    return choiceCategoriesWithOptions.every(cat => {
      const numSelected = selections[cat.id]?.length || 0;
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
                const selectedCount = selections[category.id]?.length || 0;
                const isComplete = selectedCount >= category.minSelection;
                return (
                <div key={category.id} className="space-y-3">
                    <div className="flex justify-between items-center">
                    <h3 className="font-semibold text-lg">{category.title}</h3>
                    <Badge variant={isComplete ? 'default' : 'secondary'}>
                        Pilihan: {selectedCount} / {category.maxSelection} (min. {category.minSelection})
                    </Badge>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {category.products.map(product => (
                        <div key={product.id} className="flex items-center space-x-3 rounded-md border p-3">
                            <Checkbox
                                id={`check-${category.id}-${product.id}`}
                                checked={selections[category.id]?.some(p => p.id === product.id) || false}
                                onCheckedChange={(checked) => handleSelectionChange(category, product, !!checked)}
                            />
                            <Label htmlFor={`check-${category.id}-${product.id}`} className="flex-grow cursor-pointer">
                                <span>{product.name}</span>
                                <p className="text-sm text-muted-foreground">{formatCurrency(product.price)}</p>
                            </Label>
                        </div>
                    ))}
                    </div>
                </div>
                );
            })}
            </div>
        </ScrollArea>
        <DialogFooter>
            {!isConfigurationValid && (
                 <Alert variant="destructive" className="text-left">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Perhatian</AlertTitle>
                    <AlertDescription>
                        Anda harus memenuhi jumlah pilihan minimum untuk setiap kategori sebelum dapat melanjutkan.
                    </AlertDescription>
                </Alert>
            )}
          <Button variant="outline" onClick={() => handleClose(false)}>Batal</Button>
          <Button onClick={handleConfirmClick} disabled={!isConfigurationValid}>
            Tambahkan ke Pesanan - {formatCurrency(bundle.price)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
