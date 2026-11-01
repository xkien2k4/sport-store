export interface User {
  id: number;
  fullname: string;
  email: string;
  phone: string;
  role: 'admin' | 'customer';
  status: 'active' | 'locked';
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  display_order: number;
  product_count?: number;
}

export interface Brand {
  id: number;
  name: string;
  slug: string;
}

export interface ProductVariant {
  id: number;
  product_id: number;
  size: string;
  color: string;
  sku: string;
  stock: number;
}

export interface Product {
  id: number;
  category_id: number;
  brand_id: number | null;
  name: string;
  slug: string;
  sku: string;
  price: number;
  sale_price: number | null;
  thumbnail: string;
  short_description: string;
  description: string;
  stock_quantity: number;
  is_featured: boolean;
  is_new: boolean;
  sales_count: number;
  status: 'active' | 'inactive';
  brand_name?: string;
  category_name?: string;
  variants?: ProductVariant[];
}

export interface CartItem {
  id: string; // key
  product_id: number;
  variant_id?: number;
  name: string;
  sku: string;
  thumbnail: string;
  variant_info: string;
  price: number;
  quantity: number;
  stock: number;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  product_name: string;
  variant_info: string;
  unit_price: number;
  quantity: number;
  total_price: number;
}

export interface Order {
  id: number;
  order_code: string;
  user_id: number | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: string;
  subtotal: number;
  discount_amount: number;
  shipping_fee: number;
  grand_total: number;
  payment_method: 'cod' | 'bank_transfer' | 'momo';
  order_status: 'pending' | 'confirmed' | 'processing' | 'shipping' | 'delivered' | 'cancelled';
  note?: string;
  coupon_code?: string;
  created_at: string;
  items: OrderItem[];
}

export interface Coupon {
  id: number;
  code: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  min_order_amount: number;
  max_discount_amount?: number;
  usage_limit: number;
  used_count: number;
  status: number;
}

export interface Review {
  id: number;
  product_id: number;
  product_name?: string;
  thumbnail?: string;
  user_id: number;
  fullname: string;
  rating: number;
  comment: string;
  status: 'approved' | 'hidden';
  created_at: string;
}

export interface Banner {
  id: number;
  title: string;
  subtitle: string;
  link: string;
  image_url: string;
}
