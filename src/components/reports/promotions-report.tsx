
'use client';

import { useMemo } from 'react';
import { Sale, Product } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useData } from '@/context/data-context';
import ProductImage from '../common/product-image';
import { Badge } from '../ui/badge';
import { formatCurrency } from '@/lib/utils';
import { Gift } from 'lucide-react';

interface DiscountSummary {
  [voucherCode: string]: {
    count: number;
    totalDiscount: number;
  }
}

interface FreebieSummary {
    [productId: string]: {
        productDetails: Product;
        quantity: number;
    }
}

export default function PromotionsReport({ sales }: { sales: Sale[] }) {
    const { products } = useData();

    const { discountSummary, totalDiscountValue, freebieSummary } = useMemo(() => {
        const discounts: DiscountSummary = {};
        let totalDiscount = 0;
        const freebies: FreebieSummary = {};

        sales.forEach(sale => {
            // Calculate discounts
            if (sale.discount > 0 && sale.appliedVoucherCode) {
                const code = sale.appliedVoucherCode;
                if (!discounts[code]) {
                    discounts[code] = { count: 0, totalDiscount: 0 };
                }
                discounts[code].count++;
                discounts[code].totalDiscount += sale.discount;
                totalDiscount += sale.discount;
            }

            // Calculate freebies
            sale.items.forEach(orderItem => {
                if (orderItem.isFreebie) {
                    const productId = orderItem.item.id;
                    if (!freebies[productId]) {
                        // Ensure the item is a Product, not a Bundle, for freebies
                        const productDetail = products.find(p => p.id === productId);
                        if (productDetail) {
                           freebies[productId] = { productDetails: productDetail, quantity: 0 };
                        }
                    }
                    if (freebies[productId]) {
                        freebies[productId].quantity += orderItem.quantity;
                    }
                }
            });
        });
        
        return { 
            discountSummary: Object.entries(discounts).sort(([,a], [,b]) => b.totalDiscount - a.totalDiscount),
            totalDiscountValue: totalDiscount,
            freebieSummary: Object.values(freebies).sort((a,b) => b.quantity - a.quantity),
        };

    }, [sales, products]);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-4">
            <Card>
                <CardHeader>
                    <CardTitle>Ringkasan Diskon Voucher</CardTitle>
                    <CardDescription>
                        Total nilai diskon yang diberikan adalah <span className='font-bold'>{formatCurrency(totalDiscountValue)}</span>.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                     {discountSummary.length === 0 ? (
                         <div className="flex items-center justify-center h-48 text-sm text-muted-foreground">
                            Tidak ada diskon yang digunakan pada periode ini.
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Kode Voucher</TableHead>
                                    <TableHead>Frekuensi</TableHead>
                                    <TableHead className="text-right">Total Diskon</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {discountSummary.map(([code, data]) => (
                                    <TableRow key={code}>
                                        <TableCell>
                                            <Badge variant="secondary">{code}</Badge>
                                        </TableCell>
                                        <TableCell>{data.count} kali</TableCell>
                                        <TableCell className="text-right font-medium">
                                            {formatCurrency(data.totalDiscount)}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>Rincian Item Gratis (BOGO)</CardTitle>
                    <CardDescription>
                        Total item yang diberikan gratis melalui promo. Penting untuk stok opname.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                     {freebieSummary.length === 0 ? (
                         <div className="flex items-center justify-center h-48 text-sm text-muted-foreground">
                             <div className='text-center space-y-2'>
                                <Gift className="mx-auto h-8 w-8 text-muted-foreground/50" />
                                <p>Tidak ada item gratis yang dibagikan.</p>
                             </div>
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Produk</TableHead>
                                    <TableHead className="text-right">Jumlah Gratis</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {freebieSummary.map(item => (
                                    <TableRow key={item.productDetails.id}>
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                 <ProductImage 
                                                    name={item.productDetails.name}
                                                    src={item.productDetails.image}
                                                    alt={item.productDetails.name}
                                                    className="w-10 h-10 rounded-md"
                                                />
                                                <div>
                                                    <p className="font-medium">{item.productDetails.name}</p>
                                                    <p className="text-xs text-muted-foreground">{item.productDetails.category}</p>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Badge className="text-base">{item.quantity}</Badge>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
