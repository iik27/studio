
import { Product, Sale, User, Voucher, OrderItem, ProductBundle, OnlineOrder, OnlineOrderStatus } from '@/lib/types';
import { placeholderImages } from './placeholder-images';

export const users: User[] = [
  { id: 'user-1', name: 'Admin', email: 'admin@kasirin.com', role: 'admin', avatar: 'https://raw.githubusercontent.com/shadcn-ui/ui/main/apps/www/public/avatars/01.png' },
  { id: 'user-2', name: 'Kasir', email: 'cashier@kasirin.com', role: 'cashier', avatar: 'https://raw.githubusercontent.com/shadcn-ui/ui/main/apps/www/public/avatars/02.png' },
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
  { id: 'prod-13', name: 'Vodka', category: 'Alcohol', price: 250000, stock: 20, image: placeholderImages.find(p => p.id === 'prod-13')?.imageUrl || '', isFavorite: false, type: 'product' },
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
  const paymentMethods: Sale['paymentMethod'][] = ['Cash', 'Credit Card', 'E-Wallet', 'QRIS'];
  const paidAmount = total + (Math.random() > 0.5 ? [0, 5000, 10000][Math.floor(Math.random()*3)] : 0)
  const cashier = users[Math.floor(Math.random() * users.length)];

  return {
    id: `sale-${i + 1}`,
    timestamp: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000), // Sales within the last 30 days
    items: saleItems,
    subtotal: subtotal,
    discount: 0,
    tax: tax,
    total: total,
    paymentMethod: paymentMethods[Math.floor(Math.random() * paymentMethods.length)],
    cashierId: cashier.id,
    cashierName: cashier.name,
    paidAmount,
    change: paidAmount - total,
    status: 'Completed',
    shiftId: `SHIFT-${Math.floor(Math.random() * 3) + 1}`,
    shiftLabel: `Shift ${['Pagi', 'Siang', 'Malam'][Math.floor(Math.random() * 3)]}`,
    queueNumber: i + 1,
  };
}).sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

export const vouchers: Voucher[] = [
    { 
      id: 'vouch-1', 
      code: 'WEEKEND10', 
      type: 'percentage', 
      value: 10, 
      isActive: true,
      minPurchase: 50000,
      applicableTo: 'all',
      validDays: [0, 6], // Weekend only
      usageCount: 0,
    },
    { 
      id: 'vouch-2', 
      code: 'MAKANSIANG', 
      type: 'fixed', 
      value: 15000, 
      isActive: true,
      minPurchase: 75000,
      applicableTo: 'all',
      validFromHour: 11,
      validToHour: 14,
      usageCount: 0,
    },
    { 
      id: 'vouch-3', 
      code: 'EXPIRED', 
      type: 'fixed', 
      value: 2000, 
      isActive: false,
      applicableTo: 'all',
      usageCount: 0,
    },
    {
      id: 'vouch-4',
      code: 'BOGOFCROISSANT',
      type: 'bogo',
      value: 0,
      bogoBuyProductId: 'prod-5', // Croissant
      bogoBuyQuantity: 2,
      bogoGetProductId: 'prod-5', // Croissant
      bogoGetQuantity: 1,
      isActive: true,
      applicableTo: 'all',
      usageCount: 0,
    },
    {
      id: 'vouch-5',
      code: 'GRATISLATTE',
      type: 'bogo',
      value: 0,
      bogoBuyProductId: 'prod-12', // Biji Kopi 250g
      bogoBuyQuantity: 1,
      bogoGetProductId: 'prod-2', // Latte
      bogoGetQuantity: 1,
      isActive: true,
      applicableTo: 'all',
      usageCount: 0,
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
            { id: 'item-ol-1-1', item: products.find(p => p.id === 'prod-2')!, quantity: 1, finalPrice: 35000, notes: 'Less sugar' },
            { id: 'item-ol-1-2', item: products.find(p => p.id === 'prod-5')!, quantity: 2, finalPrice: 27500 },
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
            { id: 'item-ol-2-1', item: products.find(p => p.id === 'prod-4')!, quantity: 1, finalPrice: 30000 },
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
            { 
                id: 'item-ol-3-1', 
                item: bundles.find(b => b.id === 'bundle-2')!, 
                quantity: 1, 
                finalPrice: 90000, 
                notes: 'Cappuccino & Muffin',
                selectedBundleProducts: {
                    'cat-2-1': {
                        'prod-3': { product: products.find(p => p.id === 'prod-3')!, quantity: 1 },
                        'prod-4': { product: products.find(p => p.id === 'prod-4')!, quantity: 1 }
                    },
                    'cat-2-2': {
                        'prod-7': { product: products.find(p => p.id === 'prod-7')!, quantity: 1 }
                    }
                }
            },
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
            { id: 'item-ol-4-1', item: products.find(p => p.id === 'prod-8')!, quantity: 1, finalPrice: 45000 },
        ],
        total: 45000,
        timestamp: new Date(Date.now() - 35 * 60 * 1000),
    },
];

export const initialAvatarOptions = [
    'https://raw.githubusercontent.com/shadcn-ui/ui/main/apps/www/public/avatars/01.png',
    'https://raw.githubusercontent.com/shadcn-ui/ui/main/apps/www/public/avatars/02.png',
    'https://raw.githubusercontent.com/shadcn-ui/ui/main/apps/www/public/avatars/03.png',
    'https://raw.githubusercontent.com/shadcn-ui/ui/main/apps/www/public/avatars/04.png',
    'https://raw.githubusercontent.com/shadcn-ui/ui/main/apps/www/public/avatars/05.png',
]
