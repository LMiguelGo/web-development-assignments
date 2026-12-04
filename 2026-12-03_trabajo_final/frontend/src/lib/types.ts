export type UserRole = 'admin' | 'customer';
export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'cancelled';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export interface Category {
  id: number;
  name: string;
  description: string | null;
}

export interface Product {
  id: number;
  categoryId: number;
  category?: Category;
  name: string;
  description: string;
  price: number;
  stock: number;
  imageUrl: string;
  active: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderItem {
  id: number;
  orderId: number;
  productId: number;
  product?: Product;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface Order {
  id: number;
  userId: number;
  user?: User;
  status: OrderStatus;
  total: number;
  shippingName: string;
  shippingAddress: string;
  shippingPhone: string;
  notes: string | null;
  createdAt: string;
  items: OrderItem[];
}
