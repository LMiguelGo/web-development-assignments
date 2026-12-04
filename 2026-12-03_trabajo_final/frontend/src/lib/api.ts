import { mockApi } from './mock-data';
import { AuthResponse, Category, Order, OrderStatus, Product, User } from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
export const IS_MOCK_MODE = process.env.NEXT_PUBLIC_DATA_MODE === 'mock';

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('tienda_token');
}

function getStoredUser(): User | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem('tienda_user');
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    cache: 'no-store',
  });

  if (!res.ok) {
    let errorMessage = `Error HTTP ${res.status}`;
    try {
      const body = await res.json();
      if (Array.isArray(body.message)) {
        errorMessage = body.message.join(' · ');
      } else if (body.message) {
        errorMessage = body.message;
      }
    } catch {
      // Ignorar si no es JSON
    }
    throw new Error(errorMessage);
  }

  return res.json() as Promise<T>;
}

export const formatCOP = (value: number) =>
  new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(value);

export const api = {
  async login(email: string, password: string): Promise<AuthResponse> {
    if (IS_MOCK_MODE) return mockApi.login(email);
    return request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  async register(name: string, email: string, password: string): Promise<AuthResponse> {
    if (IS_MOCK_MODE) return mockApi.register(name, email);
    return request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
  },

  async me(): Promise<User> {
    if (IS_MOCK_MODE) {
      const user = getStoredUser();
      if (!user) throw new Error('No autenticado');
      return user;
    }
    return request<User>('/auth/me');
  },

  async getCategories(): Promise<Category[]> {
    if (IS_MOCK_MODE) return mockApi.getCategories();
    return request<Category[]>('/categories');
  },

  async createCategory(data: { name: string; description?: string }): Promise<Category> {
    if (IS_MOCK_MODE) return mockApi.createCategory(data);
    return request<Category>('/categories', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async updateCategory(
    id: number,
    data: { name?: string; description?: string },
  ): Promise<Category> {
    if (IS_MOCK_MODE) return mockApi.updateCategory(id, data);
    return request<Category>(`/categories/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  async deleteCategory(id: number): Promise<void> {
    if (IS_MOCK_MODE) return mockApi.deleteCategory(id);
    await request(`/categories/${id}`, { method: 'DELETE' });
  },

  async getProducts(params?: {
    search?: string;
    categoryId?: number;
    minPrice?: number;
    maxPrice?: number;
    includeInactive?: boolean;
  }): Promise<Product[]> {
    if (IS_MOCK_MODE) return mockApi.getProducts(params);
    const qs = new URLSearchParams();
    if (params?.search) qs.set('search', params.search);
    if (params?.categoryId) qs.set('categoryId', String(params.categoryId));
    if (params?.minPrice !== undefined) qs.set('minPrice', String(params.minPrice));
    if (params?.maxPrice !== undefined) qs.set('maxPrice', String(params.maxPrice));
    if (params?.includeInactive) qs.set('includeInactive', 'true');
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request<Product[]>(`/products${suffix}`);
  },

  async getProduct(id: number): Promise<Product> {
    if (IS_MOCK_MODE) return mockApi.getProduct(id);
    return request<Product>(`/products/${id}`);
  },

  async createProduct(data: {
    categoryId: number;
    name: string;
    description: string;
    price: number;
    stock: number;
    imageUrl?: string;
    active?: boolean;
  }): Promise<Product> {
    if (IS_MOCK_MODE) {
      return mockApi.createProduct({
        ...data,
        imageUrl: data.imageUrl || '/images/product-default.svg',
        active: data.active ?? true,
      });
    }
    return request<Product>('/products', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async updateProduct(id: number, data: Partial<Product>): Promise<Product> {
    if (IS_MOCK_MODE) return mockApi.updateProduct(id, data);
    return request<Product>(`/products/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  async deleteProduct(id: number): Promise<void> {
    if (IS_MOCK_MODE) return mockApi.deleteProduct(id);
    await request(`/products/${id}`, { method: 'DELETE' });
  },

  async createOrder(payload: {
    items: { productId: number; quantity: number }[];
    shippingName: string;
    shippingAddress: string;
    shippingPhone: string;
    notes?: string;
  }): Promise<Order> {
    if (IS_MOCK_MODE) return mockApi.createOrder(getStoredUser(), payload);
    return request<Order>('/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async getMyOrders(): Promise<Order[]> {
    if (IS_MOCK_MODE) {
      const user = getStoredUser();
      if (!user) throw new Error('Debes iniciar sesión para ver tus pedidos');
      return mockApi.getMyOrders(user.id);
    }
    return request<Order[]>('/orders/my');
  },

  async getAllOrders(): Promise<Order[]> {
    if (IS_MOCK_MODE) return mockApi.getAllOrders();
    return request<Order[]>('/orders');
  },

  async updateOrderStatus(id: number, status: OrderStatus): Promise<Order> {
    if (IS_MOCK_MODE) return mockApi.updateOrderStatus(id, status);
    return request<Order>(`/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },
};
