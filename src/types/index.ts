import type { OrderStatus } from "@/lib/order-status";

export type UserRole = "USER" | "ADMIN";

export interface ProductVariant {
  label: string;
  colorHex?: string;
  stock: number;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductDTO {
  _id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  originalPrice: number;
  stock: number;
  category: string;
  subCategory: string;
  brand: string;
  images: string[];
  variants: ProductVariant[];
  specs: ProductSpec[];
  rating: number;
  numReviews: number;
  isActive: boolean;
  isFeatured: boolean;
  isNewArrival: boolean;
  isBestSeller: boolean;
  salesCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CartItemDTO {
  productId: string;
  name: string;
  slug?: string;
  image: string;
  price: number;
  stock: number;
  variant: string;
  quantity: number;
  isActive?: boolean;
}

export interface ShippingAddressDTO {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

export interface OrderItemDTO {
  product: string;
  name: string;
  image: string;
  price: number;
  variant: string;
  quantity: number;
}

export interface StatusHistoryEntryDTO {
  status: OrderStatus;
  reason?: string;
  updatedBy?: string;
  actorRole?: string;
  timestamp: string;
}

export interface OrderDTO {
  _id: string;
  orderNumber: string;
  user:
    | {
        _id: string;
        name: string;
        email: string;
      }
    | string;
  items: OrderItemDTO[];
  shippingAddress: ShippingAddressDTO;
  subtotal: number;
  shippingFee: number;
  total: number;
  paymentMethod: "COD";
  status: OrderStatus;
  statusHistory: StatusHistoryEntryDTO[];
  deliveredAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewDTO {
  _id: string;
  product: string;
  user: {
    _id: string;
    name: string;
    image?: string;
  };
  rating: number;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ActionResult<T = undefined> {
  success: boolean;
  message?: string;
  error?: string;
  data?: T;
  fieldErrors?: Record<string, string[]>;
}
