export interface OrderItem {
  id: string;
  title: string;
  quantity: number;
  subtotal: number;
  unitPrice?: number;
}

export type OrderStatus =
  | 'PENDING'
  | 'PAID'
  | 'SHIPPED'
  | 'CANCELLED'
  | 'REFUNDED';

export interface ShippingAddress {
  fullName: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  phone: string;
  extra?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;

  status: OrderStatus;

  subtotal: number | string;
  tax: number | string;
  discount: number | string;
  total: number | string;
  currency: string;

  shippingAddress?: ShippingAddress;

  paymentIntentId?: string;
  paidAt?: string;

  createdAt: string;
  updatedAt: string;

  items: OrderItem[];
}
