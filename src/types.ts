export type UserRole = "admin" | "customer";

export interface StoreSettings {
  store_name: string;
  store_tagline: string;
  store_email: string;
  store_phone: string;
  store_whatsapp: string;
  store_address: string;
  store_origin_city: string;
  doku_mode: "simulator" | "sandbox" | "production";
  doku_client_id: string;
  doku_secret_key: string;
  doku_callback_base_url: string;
  doku_payment_due_minutes: string;
  flash_sale_title: string;
  flash_sale_end: string;
  announcement_text: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  phone: string;
  role: UserRole;
}

export interface UserAddress {
  id: number;
  user_id: number;
  label: string;
  recipient_name: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  postal_code: string;
  full_address: string;
  is_default: boolean;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  icon: string;
  description: string;
  sort_order: number;
}

export interface ProductVariant {
  id: number;
  product_id: number;
  variant_name: string;
  variant_value: string;
  sku: string;
  price_diff: number;
  stock: number;
  is_active: boolean;
}

export interface ProductImage {
  id: number;
  product_id: number;
  image_url: string;
  alt_text: string;
  sort_order: number;
  is_primary: boolean;
}

export interface ProductReview {
  id: number;
  product_id: number;
  user_id: number | null;
  reviewer_name: string;
  rating: number;
  comment: string;
  is_verified: boolean;
  is_visible: boolean;
  created_at: string;
}

export interface Product {
  id: number;
  category_id: number;
  category_name: string;
  category_slug: string;
  sku: string;
  name: string;
  slug: string;
  short_desc: string;
  description: string;
  specs: Record<string, string>;
  price: number;
  compare_at_price: number | null;
  cost_price: number;
  weight_grams: number;
  stock: number;
  sold_count: number;
  rating_avg: number;
  review_count: number;
  image_url: string;
  is_featured: boolean;
  is_flash_sale: boolean;
  is_active: boolean;
  variants: ProductVariant[];
  images: ProductImage[];
  reviews: ProductReview[];
}

export interface Voucher {
  id: number;
  code: string;
  title: string;
  discount_type: "percent" | "fixed";
  discount_value: number;
  min_purchase: number;
  max_discount: number | null;
  usage_limit: number;
  used_count: number;
  is_active: boolean;
}

export interface CartEntry {
  key: string;
  product_id: number;
  variant_id: number | null;
  quantity: number;
}

export interface CartLineItem {
  key: string;
  product: Product;
  variant: ProductVariant | null;
  quantity: number;
  unit_price: number;
  compare_unit_price: number | null;
  available_stock: number;
  line_total: number;
  line_weight_grams: number;
  variant_label: string;
}

export interface CartSummary {
  items: CartLineItem[];
  total_qty: number;
  subtotal: number;
  total_weight_grams: number;
  total_weight_kg: number;
}

export type OrderStatus =
  | "pending_payment"
  | "paid"
  | "processing"
  | "shipped"
  | "completed"
  | "cancelled"
  | "expired";

export interface OrderItem {
  product_id: number;
  product_name: string;
  variant_label: string;
  sku: string;
  image_url: string;
  unit_price: number;
  quantity: number;
  subtotal: number;
}

export interface Order {
  id: number;
  invoice_number: string;
  user_id: number | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_province: string;
  shipping_city: string;
  shipping_district: string;
  shipping_postal_code: string;
  shipping_address: string;
  courier_code: string;
  courier_service: string;
  shipping_cost: number;
  tracking_number: string;
  subtotal: number;
  discount_amount: number;
  voucher_code: string;
  total_amount: number;
  payment_method_pref: string;
  payment_channel: string;
  status: OrderStatus;
  notes: string;
  created_at: string;
  paid_at: string | null;
  shipped_at: string | null;
  completed_at: string | null;
  items: OrderItem[];
}

export interface DokuTransaction {
  id: number;
  order_id: number;
  invoice_number: string;
  request_id: string;
  doku_uuid: string;
  mode: string;
  payment_url: string;
  payment_method: string;
  va_number: string;
  qris_payload: string;
  status: "PENDING" | "SUCCESS" | "FAILED" | "EXPIRED";
  amount: number;
  signature_verified: boolean;
  expired_at: string;
  paid_at: string | null;
  created_at: string;
  updated_at: string;
  request_headers?: Record<string, string>;
  request_body?: unknown;
  response_body?: unknown;
  webhook_payload?: unknown;
}

export interface ProvinceOption {
  name: string;
  zone: number;
  cities: string[];
}

export interface ShippingOption {
  id: string;
  code: string;
  service: string;
  etd: string;
  cost: number;
  weight_kg: number;
  desc: string;
  available: boolean;
}

export interface PersistedDatabase {
  settings: StoreSettings;
  users: User[];
  addresses: UserAddress[];
  categories: Category[];
  products: Product[];
  vouchers: Voucher[];
  orders: Order[];
  doku_txs: DokuTransaction[];
}
