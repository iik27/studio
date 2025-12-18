import { Product, Sale, User, Voucher } from '@/lib/types';
import { PlaceHolderImages } from './placeholder-images';

export const users: User[] = [
  { id: 'user-1', name: 'Admin', email: 'admin@kasirin.com', role: 'admin', avatar: '/avatars/01.png' },
  { id: 'user-2', name: 'Jane Doe', email: 'jane.doe@kasirin.com', role: 'cashier', avatar: '/avatars/02.png' },
];

export const products: Product[] = [
  { id: 'prod-1', name: 'Espresso', category: 'Coffee', price: 2.50, stock: 100, image: PlaceHolderImages.find(p => p.id === 'prod-1')?.imageUrl || '' },
  { id: 'prod-2', name: 'Latte', category: 'Coffee', price: 3.50, stock: 80, image: PlaceHolderImages.find(p => p.id === 'prod-2')?.imageUrl || '' },
  { id: 'prod-3', name: 'Cappuccino', category: 'Coffee', price: 3.50, stock: 75, image: PlaceHolderImages.find(p => p.id === 'prod-3')?.imageUrl || '' },
  { id: 'prod-4', name: 'Iced Americano', category: 'Coffee', price: 3.00, stock: 90, image: PlaceHolderImages.find(p => p.id === 'prod-4')?.imageUrl || '' },
  { id: 'prod-5', name: 'Croissant', category: 'Pastries', price: 2.75, stock: 50, image: PlaceHolderImages.find(p => p.id === 'prod-5')?.imageUrl || '' },
  { id: 'prod-6', name: 'Chocolate Cookie', category: 'Pastries', price: 1.50, stock: 120, image: PlaceHolderImages.find(p => p.id === 'prod-6')?.imageUrl || '' },
  { id: 'prod-7', name: 'Blueberry Muffin', category: 'Pastries', price: 2.25, stock: 60, image: PlaceHolderImages.find(p => p.id === 'prod-7')?.imageUrl || '' },
  { id: 'prod-8', name: 'Cheesecake Slice', category: 'Cakes', price: 4.50, stock: 30, image: PlaceHolderImages.find(p => p.id === 'prod-8')?.imageUrl || '' },
  { id: 'prod-9', name: 'Club Sandwich', category: 'Sandwiches', price: 7.50, stock: 25, image: PlaceHolderImages.find(p => p.id === 'prod-9')?.imageUrl || '' },
  { id: 'prod-10', name: 'Mineral Water', category: 'Drinks', price: 1.00, stock: 200, image: PlaceHolderImages.find(p => p.id === 'prod-10')?.imageUrl || '' },
  { id: 'prod-11', name: 'Orange Juice', category: 'Drinks', price: 3.00, stock: 70, image: PlaceHolderImages.find(p => p.id === 'prod-11')?.imageUrl || '' },
  { id: 'prod-12', name: 'Coffee Beans 250g', category: 'Merchandise', price: 12.00, stock: 40, image: PlaceHolderImages.find(p => p.id === 'prod-12')?.imageUrl || '' },
];

export const sales: Sale[] = Array.from({ length: 50 }, (_, i) => {
  const numItems = Math.floor(Math.random() * 3) + 1;
  const saleItems = Array.from({ length: numItems }, () => {
    const product = products[Math.floor(Math.random() * products.length)];
    return { product, quantity: Math.floor(Math.random() * 2) + 1 };
  });

  const subtotal = saleItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const tax = subtotal * 0.1;
  const total = subtotal + tax;
  const paymentMethods: Sale['paymentMethod'][] = ['Cash', 'Credit Card', 'E-Wallet'];

  return {
    id: `sale-${i + 1}`,
    timestamp: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000), // Sales within the last 30 days
    items: saleItems,
    subtotal: subtotal,
    discount: 0,
    tax: tax,
    total: total,
    paymentMethod: paymentMethods[Math.floor(Math.random() * paymentMethods.length)],
    cashierId: 'user-2',
    cashierName: 'Jane Doe',
  };
}).sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

export const vouchers: Voucher[] = [
    { id: 'vouch-1', code: 'WEEKEND10', type: 'percentage', value: 10, expiryDate: new Date('2024-12-31'), isActive: true },
    { id: 'vouch-2', code: 'SAVE5', type: 'fixed', value: 5, expiryDate: new Date('2024-10-31'), isActive: true },
    { id: 'vouch-3', code: 'EXPIRED', type: 'fixed', value: 2, expiryDate: new Date('2023-01-01'), isActive: false },
]
