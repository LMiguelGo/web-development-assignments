import { Category, Order, OrderStatus, Product, User } from './types';

export const MOCK_CATEGORIES: Category[] = [
  { id: 1, name: 'Tecnología', description: 'Equipos y periféricos de cómputo' },
  { id: 2, name: 'Accesorios', description: 'Complementos diarios para trabajo y estudio' },
  { id: 3, name: 'Hogar y Oficina', description: 'Artículos ergonómicos y de escritorio' },
  { id: 4, name: 'Papelería', description: 'Cuadernos, escritura y organización' },
];

export const MOCK_PRODUCTS: Product[] = [
  {
    id: 1,
    categoryId: 1,
    category: MOCK_CATEGORIES[0],
    name: 'Teclado Mecánico Compacto',
    description: 'Teclado 75% con switches táctiles silenciosos y retroiluminación blanca.',
    price: 249900,
    stock: 12,
    imageUrl: '/images/teclado.svg',
    active: true,
  },
  {
    id: 2,
    categoryId: 1,
    category: MOCK_CATEGORIES[0],
    name: 'Mouse Inalámbrico Ergonómico',
    description: 'Mouse recargable USB-C con 6 botones programables y sensor óptico preciso.',
    price: 129900,
    stock: 18,
    imageUrl: '/images/mouse.svg',
    active: true,
  },
  {
    id: 3,
    categoryId: 1,
    category: MOCK_CATEGORIES[0],
    name: 'Audífonos Over-Ear Studio',
    description: 'Auriculares cerrados con micrófono desmontable y cable trenzado.',
    price: 319000,
    stock: 7,
    imageUrl: '/images/audifonos.svg',
    active: true,
  },
  {
    id: 4,
    categoryId: 2,
    category: MOCK_CATEGORIES[1],
    name: 'Hub USB-C 7 en 1',
    description: 'Adaptador multipuerto con HDMI 4K, lector SD y carga rápida PD.',
    price: 145000,
    stock: 15,
    imageUrl: '/images/hub.svg',
    active: true,
  },
  {
    id: 5,
    categoryId: 2,
    category: MOCK_CATEGORIES[1],
    name: 'Mochila Antirrobo 15.6"',
    description: 'Mochila impermeable con compartimento acolchado para portátil.',
    price: 189000,
    stock: 9,
    imageUrl: '/images/mochila.svg',
    active: true,
  },
  {
    id: 6,
    categoryId: 3,
    category: MOCK_CATEGORIES[2],
    name: 'Soporte Ajustable para Laptop',
    description: 'Base de aluminio plegable con 6 niveles de inclinación.',
    price: 89900,
    stock: 20,
    imageUrl: '/images/soporte.svg',
    active: true,
  },
  {
    id: 7,
    categoryId: 3,
    category: MOCK_CATEGORIES[2],
    name: 'Lámpara LED de Escritorio',
    description: 'Lámpara regulable con 3 temperaturas de color y brazo articulado.',
    price: 115000,
    stock: 4,
    imageUrl: '/images/lampara.svg',
    active: true,
  },
  {
    id: 8,
    categoryId: 4,
    category: MOCK_CATEGORIES[3],
    name: 'Cuaderno Punteado A5',
    description: 'Libreta tapa dura de 192 páginas papel 100g ideal para apuntes.',
    price: 42000,
    stock: 30,
    imageUrl: '/images/cuaderno.svg',
    active: true,
  },
  {
    id: 9,
    categoryId: 4,
    category: MOCK_CATEGORIES[3],
    name: 'Set de Bolígrafos Gel x6',
    description: 'Tinta negra de secado rápido punta fina 0.5mm.',
    price: 28500,
    stock: 0,
    imageUrl: '/images/boligrafos.svg',
    active: true,
  },
];

const MOCK_USERS: User[] = [
  { id: 1, name: 'Administrador Catálogo', email: 'admin@tienda.local', role: 'admin' },
  { id: 2, name: 'Cliente Demo', email: 'cliente@tienda.local', role: 'customer' },
];

const MOCK_ORDERS: Order[] = [
  {
    id: 1001,
    userId: 2,
    user: MOCK_USERS[1],
    status: 'confirmed',
    total: 249900,
    shippingName: 'Cliente Demo',
    shippingAddress: 'Cra 15 # 80-45, Bogotá',
    shippingPhone: '3005550101',
    notes: 'Entregar en portería',
    createdAt: new Date().toISOString(),
    items: [
      {
        id: 1,
        orderId: 1001,
        productId: 1,
        product: MOCK_PRODUCTS[0],
        quantity: 1,
        unitPrice: 249900,
        subtotal: 249900,
      },
    ],
  },
];

// Estado en memoria para demostración de Entrega 1 sin backend
let categoriesState = [...MOCK_CATEGORIES];
let productsState = [...MOCK_PRODUCTS];
let ordersState = [...MOCK_ORDERS];
let mockCurrentUser: User | null = null;

const wait = (ms = 180) => new Promise((res) => setTimeout(res, ms));

export const mockApi = {
  async login(email: string) {
    await wait();
    const found = MOCK_USERS.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!found) {
      throw new Error('En modo demo usa admin@tienda.local o cliente@tienda.local');
    }
    mockCurrentUser = found;
    return { accessToken: `mock-token-${found.role}`, user: found };
  },
  async register(name: string, email: string) {
    await wait();
    const newUser: User = { id: Date.now(), name, email, role: 'customer' };
    MOCK_USERS.push(newUser);
    mockCurrentUser = newUser;
    return { accessToken: 'mock-token-customer', user: newUser };
  },
  async getCategories() {
    await wait(80);
    return [...categoriesState];
  },
  async createCategory(data: { name: string; description?: string }) {
    await wait();
    const cat: Category = {
      id: Math.max(0, ...categoriesState.map((c) => c.id)) + 1,
      name: data.name,
      description: data.description || null,
    };
    categoriesState = [...categoriesState, cat];
    return cat;
  },
  async updateCategory(id: number, data: { name?: string; description?: string }) {
    await wait();
    categoriesState = categoriesState.map((c) =>
      c.id === id ? { ...c, ...data, description: data.description ?? c.description } : c,
    );
    return categoriesState.find((c) => c.id === id)!;
  },
  async deleteCategory(id: number) {
    await wait();
    if (productsState.some((p) => p.categoryId === id)) {
      throw new Error('No se puede eliminar la categoría porque tiene productos asociados');
    }
    categoriesState = categoriesState.filter((c) => c.id !== id);
  },
  async getProducts(params?: {
    search?: string;
    categoryId?: number;
    minPrice?: number;
    maxPrice?: number;
    includeInactive?: boolean;
  }) {
    await wait(120);
    return productsState.filter((p) => {
      if (!params?.includeInactive && !p.active) return false;
      if (params?.search) {
        const q = params.search.toLowerCase();
        if (!p.name.toLowerCase().includes(q) && !p.description.toLowerCase().includes(q)) {
          return false;
        }
      }
      if (params?.categoryId && p.categoryId !== params.categoryId) return false;
      if (params?.minPrice !== undefined && p.price < params.minPrice) return false;
      if (params?.maxPrice !== undefined && p.price > params.maxPrice) return false;
      return true;
    });
  },
  async getProduct(id: number) {
    await wait(100);
    const product = productsState.find((p) => p.id === id);
    if (!product) throw new Error('Producto no encontrado');
    return product;
  },
  async createProduct(data: Omit<Product, 'id' | 'category'>) {
    await wait();
    const category = categoriesState.find((c) => c.id === data.categoryId);
    const product: Product = {
      ...data,
      id: Math.max(0, ...productsState.map((p) => p.id)) + 1,
      category,
    };
    productsState = [...productsState, product];
    return product;
  },
  async updateProduct(id: number, data: Partial<Product>) {
    await wait();
    const category = data.categoryId
      ? categoriesState.find((c) => c.id === data.categoryId)
      : undefined;
    productsState = productsState.map((p) =>
      p.id === id ? { ...p, ...data, category: category ?? p.category } : p,
    );
    return productsState.find((p) => p.id === id)!;
  },
  async deleteProduct(id: number) {
    await wait();
    productsState = productsState.filter((p) => p.id !== id);
  },
  async createOrder(
    user: User | null,
    payload: {
      items: { productId: number; quantity: number }[];
      shippingName: string;
      shippingAddress: string;
      shippingPhone: string;
      notes?: string;
    },
  ) {
    await wait();
    const actor = user ?? mockCurrentUser ?? MOCK_USERS[1];
    let total = 0;
    const orderId = Math.max(1000, ...ordersState.map((o) => o.id)) + 1;
    const items = payload.items.map((reqItem, idx) => {
      const prod = productsState.find((p) => p.id === reqItem.productId);
      if (!prod) throw new Error('Producto no encontrado');
      if (prod.stock < reqItem.quantity) {
        throw new Error(`Stock insuficiente para ${prod.name}`);
      }
      prod.stock -= reqItem.quantity;
      const subtotal = prod.price * reqItem.quantity;
      total += subtotal;
      return {
        id: idx + 1,
        orderId,
        productId: prod.id,
        product: { ...prod },
        quantity: reqItem.quantity,
        unitPrice: prod.price,
        subtotal,
      };
    });

    const newOrder: Order = {
      id: orderId,
      userId: actor.id,
      user: actor,
      status: 'confirmed',
      total,
      shippingName: payload.shippingName,
      shippingAddress: payload.shippingAddress,
      shippingPhone: payload.shippingPhone,
      notes: payload.notes || null,
      createdAt: new Date().toISOString(),
      items,
    };
    ordersState = [newOrder, ...ordersState];
    return newOrder;
  },
  async getMyOrders(userId: number) {
    await wait();
    return ordersState.filter((o) => o.userId === userId);
  },
  async getAllOrders() {
    await wait();
    return [...ordersState];
  },
  async updateOrderStatus(id: number, status: OrderStatus) {
    await wait();
    ordersState = ordersState.map((o) => (o.id === id ? { ...o, status } : o));
    return ordersState.find((o) => o.id === id)!;
  },
};
