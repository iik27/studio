import type { LucideIcon } from "lucide-react";

export type User = {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'cashier';
  avatar: string;
};

export type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  image: string;
};

export type Voucher = {
  id: string;
  code: string;
  type: 'fixed' | 'percentage' | 'bogo';
  value: number;
  bogoBuy?: number;
  bogoGet?: number;
  bogoProductId?: string;
  minPurchase?: number;
  validDays?: number[]; // 0 for Sunday, 1 for Monday, etc.
  validFromHour?: number; // 0-23
  validToHour?: number; // 0-23
  expiryDate: Date;
  isActive: boolean;
};

export type OrderItem = {
  product: Product;
  quantity: number;
};

export type Sale = {
  id: string;
  timestamp: Date;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paymentMethod: 'Cash' | 'Credit Card' | 'E-Wallet';
  cashierId: string;
  cashierName: string;
  paidAmount?: number;
  change?: number;
};

export type NavItem = {
    href: string;
    label: string;
    icon: LucideIcon;
    role: ('admin' | 'cashier')[];
};
