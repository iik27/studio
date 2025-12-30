
import type { LucideIcon } from "lucide-react";

export type User = {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'cashier';
  avatar: string;
};

export type Shift = {
    id: string;
    startTime: Date;
    endTime?: Date;
    startingCash: number;
    endingCash?: number;
    cashierId: string;
    status: 'open' | 'closed';
};

export type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  image: string;
  isFavorite?: boolean;
  type?: 'product'; // To help distinguish from bundles
};

export type BundleChoiceCategory = {
  id: string;
  title: string;
  productIds: string[];
  minSelection: number;
  maxSelection: number;
};

export type ProductBundle = {
  id:string;
  name: string;
  price: number;
  image: string;
  description: string;
  choiceCategories: BundleChoiceCategory[];
  type: 'bundle'; // To distinguish from regular products
  isFavorite?: boolean;
};

// Represents a selected product within a bundle in an order
export type SelectedBundleProduct = {
  [choiceCategoryId: string]: {
      [productId: string]: {
          product: Product;
          quantity: number;
      }
  }
};

export type OrderItem = {
  id: string; // Unique ID for this specific line item in the order
  item: Product | ProductBundle;
  quantity: number;
  selectedBundleProducts?: SelectedBundleProduct;
  // The final calculated price for this line item
  finalPrice: number;
  notes?: string;
  triggeredByVoucherId?: string; // To link free items to a voucher
  isFreebie?: boolean; // To mark an item as a BOGO freebie
};


export type Voucher = {
  id: string;
  code: string;
  type: 'fixed' | 'percentage' | 'bogo';
  value: number; // For fixed and percentage
  minPurchase?: number;

  // New fields for enhanced vouchers
  maxDiscount?: number; // For percentage type
  applicableTo: 'all' | 'products' | 'categories';
  applicableProductIds?: string[];
  applicableCategories?: string[];
  
  // BOGO structure
  bogoBuyProductId?: string;
  bogoBuyQuantity?: number;
  bogoGetProductId?: string;
  bogoGetQuantity?: number;

  validDays?: number[]; // 0 for Sunday, 1 for Monday, etc.
  validFromHour?: number; // 0-23
  validToHour?: number; // 0-23
  isActive: boolean;
  usageLimit?: number;
  usageCount: number;
};

export type Sale = {
  id: string;
  timestamp: Date;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paymentMethod: 'Cash' | 'Credit Card' | 'E-Wallet' | 'QRIS';
  cashierId: string;
  cashierName: string;
  paidAmount?: number;
  change?: number;
  status: 'Completed' | 'Refunded';
  refundReason?: string;
  shiftId: string;
  shiftLabel: string;
  queueNumber: number;
  appliedVoucherCode?: string;
};

export type NavItem = {
    href: string;
    label: string;
    icon: LucideIcon;
    role: ('admin' | 'cashier')[];
};

export interface ReceiptSettings {
  storeName: string;
  storeAddress: string;
  logoUrl: string;
  headerText: string;
  footerText: string;
  showLogo: boolean;
  showStoreAddress: boolean;
  showCashierName: boolean;
  showTimestamp: boolean;
  showPaymentMethod: boolean;
  showQueueNumber: boolean;
}

export type IntegrationPlatform = 'gofood' | 'grabfood' | 'web';

export interface PlatformIntegrationSettings {
  isActive: boolean;
  webhookUrl: string;
  secretKey: string;
}

export interface PaymentGatewaySettings {
    isActive: boolean;
    provider: 'midtrans' | 'stripe' | 'xendit'; // Example providers
    publicKey: string;
    secretKey: string;
}

export interface PaymentMethodStatus {
    cash: boolean;
    creditCard: boolean;
    ewallet: boolean;
    qris: boolean;
}

export interface AppSettings {
    isTaxEnabled: boolean;
    autoPrintReceipt: boolean;
    refundPin?: string;
    receipt: ReceiptSettings;
    integrations: {
        [key in IntegrationPlatform]: PlatformIntegrationSettings;
    };
    paymentGateway: PaymentGatewaySettings;
    paymentMethods: PaymentMethodStatus;
}


// Types for Online Orders
export type OnlineOrderSource = 'GoFood' | 'GrabFood' | 'Web';
export type OnlineOrderStatus = 'Baru' | 'Disiapkan' | 'Siap Diambil' | 'Selesai' | 'Dibatalkan';

export interface OnlineOrder {
    id: string;
    orderNumber: string;
    customerName: string;
    source: OnlineOrderSource;
    status: OnlineOrderStatus;
    items: OrderItem[];
    total: number;
    timestamp: Date;
    cancellationReason?: string;
    estimatedFinishTime?: Date;
}
