export type UserRole = "customer" | "admin";

export type MembershipTier = "member" | "vip" | "svip";

export type PaymentMethod = "cod" | "bank_transfer";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "completed"
  | "cancelled";

export interface Profile {
  id: string;
  email: string | null;
  username?: string | null;
  full_name: string;
  role: UserRole;
  membership_tier: MembershipTier;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  sort_order: number;
}

export interface Product {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  origin: string;
  volume_ml: number;
  abv: number;
  price: number;
  stock: number;
  is_active: boolean;
  image_url: string | null;
  tasting_notes: string;
  food_pairing: string;
  storage_guide: string;
  created_at?: string;
  updated_at?: string;
  category?: Pick<Category, "id" | "name" | "slug"> | null;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  unit_price: number;
  quantity: number;
  line_total: number;
}

export interface Order {
  id: string;
  order_code: string;
  user_id?: string | null;
  customer_name: string;
  customer_phone: string;
  shipping_address: string;
  note: string;
  payment_method: PaymentMethod;
  transfer_bill_url?: string | null;
  transfer_bill_signed_url?: string | null;
  status: OrderStatus;
  subtotal: number;
  discount_amount?: number;
  shipping_fee: number;
  total: number;
  created_at: string;
  updated_at: string;
  items?: OrderItem[];
}

export interface CartItem {
  product_id: string;
  slug: string;
  name: string;
  price: number;
  volume_ml: number;
  abv: number;
  stock: number;
  image_url: string | null;
  quantity: number;
}
