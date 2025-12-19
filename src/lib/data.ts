import { Product, Sale, User, Voucher, OrderItem, ProductBundle, OnlineOrder, OnlineOrderStatus } from '@/lib/types';
import { placeholderImages } from './placeholder-images';

export const users: User[] = [
  { id: 'user-1', name: 'Admin', email: 'admin@kasirin.com', role: 'admin', avatar: '/avatars/01.png' },
  { id: 'user-2', name: 'Jane Doe', email: 'jane.doe@kasirin.com', role: 'cashier', avatar: '/avatars/02.png' },
];

export const products: Product[] = [
  { id: 'prod-1', name: 'Espresso', category: 'Kopi', price: 25000, stock: 100, image: placeholderImages.find(p => p.id === 'prod-1')?.imageUrl || '', isFavorite: true, type: 'product' },
  { id: 'prod-2', name: 'Latte', category: 'Kopi', price: 35000, stock: 80, image: placeholderImages.find(p => p.id === 'prod-2')?.imageUrl || '', isFavorite: true, type: 'product' },
  { id: 'prod-3', name: 'Cappuccino', category: 'Kopi', price: 35000, stock: 75, image: placeholderImages.find(p => p.id === 'prod-3')?.imageUrl || '', type: 'product' },
  { id: 'prod-4', name: 'Iced Americano', category: 'Kopi', price: 30000, stock: 90, image: placeholderImages.find(p => p.id === 'prod-4')?.imageUrl || '', type: 'product' },
  { id: 'prod-5', name: 'Croissant', category: 'Pastry', price: 27500, stock: 50, image: placeholderImages.find(p => p.id === 'prod-5')?.imageUrl || '', isFavorite: true, type: 'product' },
  { id: 'prod-6', name: 'Chocolate Cookie', category: 'Pastry', price: 15000, stock: 120, image: placeholderImages.find(p => p.id === 'prod-6')?.imageUrl || '', type: 'product' },
  { id: 'prod-7', name: 'Blueberry Muffin', category: 'Pastry', price: 22500, stock: 60, image: placeholderImages.find(p => p.id === 'prod-7')?.imageUrl || '', type: 'product' },
  { id: 'prod-8', name: 'Cheesecake Slice', category: 'Kue', price: 45000, stock: 30, image: placeholderImages.find(p => p.id === 'prod-8')?.imageUrl || '', type: 'product' },
  { id: 'prod-9', name: 'Club Sandwich', category: 'Sandwich', price: 75000, stock: 25, image: placeholderImages.find(p => p.id === 'prod-9')?.imageUrl || '', type: 'product' },
  { id: 'prod-10', name: 'Air Mineral', category: 'Minuman', price: 10000, stock: 200, image: placeholderImages.find(p => p.id === 'prod-10')?.imageUrl || '', type: 'product' },
  { id: 'prod-11', name: 'Jus Jeruk', category: 'Minuman', price: 30000, stock: 70, image: placeholderImages.find(p => p.id === 'prod-11')?.imageUrl || '', type: 'product' },
  { id: 'prod-12', name: 'Biji Kopi 250g', category: 'Merchandise', price: 120000, stock: 40, image: placeholderImages.find(p => p.id === 'prod-12')?.imageUrl || '', type: 'product' },
];

export const bundles: ProductBundle[] = [
  {
    id: 'bundle-1',
    name: 'Paket Sarapan',
    price: 55000,
    image: 'https://picsum.photos/seed/b1/400/300',
    description: 'Awali harimu dengan paket sarapan hemat.',
    type: 'bundle',
    isFavorite: true,
    choiceCategories: [
      {
        id: 'cat-1-1',
        title: 'Pilih Kopi',
        productIds: ['prod-1', 'prod-2', 'prod-3', 'prod-4'],
        minSelection: 1,
        maxSelection: 1,
      },
      {
        id: 'cat-1-2',
        title: 'Pilih Pastry',
        productIds: ['prod-5', 'prod-6', 'prod-7'],
        minSelection: 1,
        maxSelection: 1,
      },
    ],
  },
  {
    id: 'bundle-2',
    name: 'Paket Nongkrong',
    price: 90000,
    image: 'https://picsum.photos/seed/b2/400/300',
    description: 'Paket pas untuk nongkrong bareng teman.',
    type: 'bundle',
    choiceCategories: [
       {
        id: 'cat-2-1',
        title: 'Pilih 2 Minuman',
        productIds: ['prod-1', 'prod-2', 'prod-3', 'prod-4', 'prod-11'],
        minSelection: 2,
        maxSelection: 2,
      },
       {
        id: 'cat-2-2',
        title: 'Pilih 1 Cemilan',
        productIds: ['prod-5', 'prod-6', 'prod-7', 'prod-8'],
        minSelection: 1,
        maxSelection: 1,
      },
    ]
  }
];


export const sales: Sale[] = Array.from({ length: 50 }, (_, i) => {
  const numItems = Math.floor(Math.random() * 3) + 1;
  const saleItems: OrderItem[] = Array.from({ length: numItems }, (_, idx) => {
    const product = products[Math.floor(Math.random() * products.length)];
    return { 
        id: `item-${i}-${idx}`,
        item: product, 
        quantity: Math.floor(Math.random() * 2) + 1,
        finalPrice: product.price
    };
  });

  const subtotal = saleItems.reduce((acc, item) => acc + item.finalPrice * item.quantity, 0);
  const tax = subtotal * 0.11;
  const total = subtotal + tax;
  const paymentMethods: Sale['paymentMethod'][] = ['Cash', 'Credit Card', 'E-Wallet'];
  const paidAmount = total + (Math.random() > 0.5 ? [0, 5000, 10000][Math.floor(Math.random()*3)] : 0)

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
    paidAmount,
    change: paidAmount - total,
    status: 'Completed'
  };
}).sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

export const vouchers: Voucher[] = [
    { 
      id: 'vouch-1', 
      code: 'WEEKEND10', 
      type: 'percentage', 
      value: 10, 
      expiryDate: new Date('2024-12-31'), 
      isActive: true,
      minPurchase: 50000,
      validDays: [0, 6], // Weekend only
    },
    { 
      id: 'vouch-2', 
      code: 'MAKANSIANG', 
      type: 'fixed', 
      value: 15000, 
      expiryDate: new Date('2024-10-31'), 
      isActive: true,
      minPurchase: 75000,
      validFromHour: 11,
      validToHour: 14,
    },
    { 
      id: 'vouch-3', 
      code: 'EXPIRED', 
      type: 'fixed', 
      value: 2000, 
      expiryDate: new Date('2023-01-01'), 
      isActive: false 
    },
    {
      id: 'vouch-4',
      code: 'BOGOFCROISSANT',
      type: 'bogo',
      value: 0,
      bogoBuy: 1,
      bogoGet: 1,
      bogoProductId: 'prod-5', // Croissant
      expiryDate: new Date('2024-12-31'),
      isActive: true,
    }
];

export const onlineOrders: OnlineOrder[] = [
    {
        id: 'online-1',
        orderNumber: 'GF-12345',
        customerName: 'Budi Santoso',
        source: 'GoFood',
        status: 'Baru',
        items: [
            { id: 'item-ol-1-1', name: 'Latte', quantity: 1, price: 35000, notes: 'Less sugar' },
            { id: 'item-ol-1-2', name: 'Croissant', quantity: 2, price: 27500 },
        ],
        total: 90000,
        timestamp: new Date(Date.now() - 5 * 60 * 1000), // 5 minutes ago
    },
    {
        id: 'online-2',
        orderNumber: 'GR-67890',
        customerName: 'Citra Lestari',
        source: 'GrabFood',
        status: 'Disiapkan',
        items: [
            { id: 'item-ol-2-1', name: 'Iced Americano', quantity: 1, price: 30000 },
        ],
        total: 30000,
        timestamp: new Date(Date.now() - 15 * 60 * 1000),
    },
     {
        id: 'online-3',
        orderNumber: 'WEB-10112',
        customerName: 'David Kim',
        source: 'Web',
        status: 'Baru',
        items: [
            { id: 'item-ol-3-1', name: 'Paket Nongkrong', quantity: 1, price: 90000, notes: 'Cappuccino & Muffin' },
        ],
        total: 90000,
        timestamp: new Date(Date.now() - 2 * 60 * 1000),
    },
    {
        id: 'online-4',
        orderNumber: 'GF-12346',
        customerName: 'Eka Wijaya',
        source: 'GoFood',
        status: 'Siap Diambil',
        items: [
            { id: 'item-ol-4-1', name: 'Cheesecake Slice', quantity: 1, price: 45000 },
        ],
        total: 45000,
        timestamp: new Date(Date.now() - 35 * 60 * 1000),
    },
];

export const placeholderImages: { id: string; imageUrl: string; }[] = [
    { id: 'prod-1', imageUrl: 'https://images.unsplash.com/photo-1612509590595-785e974ed690?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwzfHxlc3ByZXNzbyUyMGNvZmZlZXxlbnwwfHx8fDE3NjU5MzA0MzJ8MA&ixlib=rb-4.1.0&q=80&w=1080' },
    { id: 'prod-2', imageUrl: 'https://images.unsplash.com/photo-1531441802565-2948024f1b22?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHw1fHxsYXR0ZSUyMGFydHxlbnwwfHx8fDE3NjYwMjQ3MTR8MA&ixlib=rb-4.1.0&q=80&w=1080' },
    { id: 'prod-3', imageUrl: 'https://images.unsplash.com/photo-1685798830580-284b25fe3beb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwzfHxjYXBwdWNjaW5vJTIwY3VwfGVufDB8fHx8MTc2NjA0ODU2Nnww&ixlib=rb-4.1.0&q=80&w=1080' },
    { id: 'prod-4', imageUrl: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwyfHxpY2VkJTIwY29mZmVlfGVufDB8fHx8MTc2NjA0ODU2Nnww&ixlib=rb-4.1.0&q=80&w=1080' },
    { id: 'prod-5', imageUrl: 'https://images.unsplash.com/photo-1597528673850-e27492b0335f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHw3fHxjcm9pc3NhbnQlMjBwYXN0cnl8ZW58MHx8fHwxNzY1OTU5ODYwfDA&ixlib=rb-4.1.0&q=80&w=1080' },
    { id: 'prod-6', imageUrl: 'https://images.unsplash.com/photo-1611945007935-925b09ddcf1b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxMHx8Y2hvY29sYXRlJTIwY29va2llfGVufDB8fHx8MTc2NjAzMTM5MXww&ixlib=rb-4.1.0&q=80&w=1080' },
    { id: 'prod-7', imageUrl: 'https://images.unsplash.com/photo-1637087788517-c63086ec5b7e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHw3fHxibHVlYmVycnklMjBtdWZmaW58ZW58MHx8fHwxNzY1OTk5MzIwfDA&ixlib=rb-4.1.0&q=80&w=1080' },
    { id: 'prod-8', imageUrl: 'https://images.unsplash.com/photo-1639665047213-d2b6eb288dc8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHw2fHxjaGVlc2VjYWtlJTIwc2xpY2V8ZW58MHx8fHwxNzY1OTg0NTQ3fDA&ixlib=rb-4.1.0&q=80&w=1080' },
    { id: 'prod-9', imageUrl: 'https://images.unsplash.com/photo-1676300184084-de35d56a9a70?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwzfHxjbHViJTIwc2FuZHdpY2h8ZW58MHx8fHwxNzY2MDI0NzE0fDA&ixlib=rb-4.1.0&q=80&w=1080' },
    { id: 'prod-10', imageUrl: 'https://images.unsplash.com/photo-1605608800690-9e496dfdac1c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHw5fHx3YXRlciUyMGJvdHRsZXxlbnwwfHx8fDE3NjYwNDk2MDd8MA&ixlib=rb-4.1.0&q=80&w=1080' },
    { id: 'prod-11', imageUrl: 'https://images.unsplash.com/photo-1619241638225-14d56e47ae64?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHw0fHxvcmFuZ2UlMjBqdWljZXxlbnwwfHx8fDE3NjYwMzk2NjJ8MA&ixlib=rb-4.1.0&q=80&w=1080' },
    { id: 'prod-12', imageUrl: 'https://images.unsplash.com/photo-1587049016823-69ef9d68bd44?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHw4fHxjb2ZmZWUlMjBiZWFuc3xlbnwwfHx8fDE3NjU5OTM4NDZ8MA&ixlib=rb-4.1.0&q=80&w=1080' }
];
