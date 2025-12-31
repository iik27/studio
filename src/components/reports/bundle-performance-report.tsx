
'use client';

import { useMemo } from 'react';
import { Sale, ProductBundle, Product } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useData } from '@/context/data-context';
import ProductImage from '../common/product-image';
import { Badge } from '../ui/badge';

interface BundlePerformanceData {
  bundleDetails: ProductBundle;
  totalSold: number;
  items: {
    [productId: string]: {
      productDetails: Product;
      quantitySold: number;
    }
  }
}

export default function BundlePerformanceReport({ sales }: { sales: Sale[] }) {
    const { bundles, products } = useData();

    const bundlePerformanceData = useMemo(() => {
        const performanceMap: { [bundleId: string]: BundlePerformanceData } = {};

        // Initialize map with all bundles
        bundles.forEach(bundle => {
            performanceMap[bundle.id] = {
                bundleDetails: bundle,
                totalSold: 0,
                items: {}
            };
        });

        sales.forEach(sale => {
            sale.items.forEach(orderItem => {
                if (orderItem.item.type === 'bundle') {
                    const bundleId = orderItem.item.id;
                    if (!performanceMap[bundleId]) return;

                    performanceMap[bundleId].totalSold += orderItem.quantity;
                    
                    if (orderItem.selectedBundleProducts) {
                        Object.values(orderItem.selectedBundleProducts).forEach(category => {
                            Object.values(category).forEach(({ product, quantity }) => {
                                const productId = product.id;
                                if (!performanceMap[bundleId].items[productId]) {
                                    performanceMap[bundleId].items[productId] = {
                                        productDetails: product,
                                        quantitySold: 0
                                    };
                                }
                                performanceMap[bundleId].items[productId].quantitySold += quantity * orderItem.quantity;
                            });
                        });
                    }
                }
            });
        });

        return Object.values(performanceMap)
            .filter(data => data.totalSold > 0)
            .sort((a,b) => b.totalSold - a.totalSold);

    }, [sales, bundles]);

    return (
        <Card className='mt-4'>
            <CardHeader>
                <CardTitle>Rincian Performa Paket</CardTitle>
                <CardDescription>
                    Analisis produk individual yang paling sering dipilih di dalam setiap paket penjualan.
                </CardDescription>
            </CardHeader>
            <CardContent>
                {bundlePerformanceData.length === 0 ? (
                     <div className="flex items-center justify-center h-48 text-sm text-muted-foreground">
                        Tidak ada penjualan paket pada periode ini.
                    </div>
                ) : (
                    <Accordion type="multiple" className="w-full">
                        {bundlePerformanceData.map(({ bundleDetails, totalSold, items }) => (
                            <AccordionItem value={bundleDetails.id} key={bundleDetails.id}>
                                <AccordionTrigger className="hover:no-underline">
                                    <div className="flex items-center gap-4 w-full pr-4">
                                        <ProductImage 
                                            name={bundleDetails.name}
                                            src={bundleDetails.image}
                                            alt={bundleDetails.name}
                                            className="w-12 h-12 rounded-md"
                                        />
                                        <div className="flex-grow text-left">
                                            <p className="font-semibold">{bundleDetails.name}</p>
                                            <p className="text-sm text-muted-foreground">Paket terjual: {totalSold} kali</p>
                                        </div>
                                    </div>
                                </AccordionTrigger>
                                <AccordionContent>
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Produk dalam Paket</TableHead>
                                                <TableHead className="text-right">Jumlah Terjual</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {Object.values(items).sort((a,b) => b.quantitySold - a.quantitySold).map(({ productDetails, quantitySold }) => (
                                                <TableRow key={productDetails.id}>
                                                    <TableCell>
                                                        <div className="flex items-center gap-3">
                                                             <ProductImage 
                                                                name={productDetails.name}
                                                                src={productDetails.image}
                                                                alt={productDetails.name}
                                                                className="w-8 h-8 rounded-md"
                                                            />
                                                            <div>
                                                                <p className="font-medium">{productDetails.name}</p>
                                                                <p className="text-xs text-muted-foreground">{productDetails.category}</p>
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <Badge variant="secondary" className="text-base">{quantitySold}</Badge>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                )}
            </CardContent>
        </Card>
    )
}
