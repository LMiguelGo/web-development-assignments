'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { CartItem, Product, User } from '@/lib/types';

interface StoreContextValue {
  user: User | null;
  ready: boolean;
  cart: CartItem[];
  cartCount: number;
  cartTotal: number;
  setSession: (token: string, user: User) => void;
  logout: () => void;
  addToCart: (product: Product, qty?: number) => string | null;
  updateQuantity: (productId: number, qty: number) => void;
  removeFromCart: (productId: number) => void;
  clearCart: () => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('tienda_user');
      if (savedUser) setUser(JSON.parse(savedUser));
      const savedCart = localStorage.getItem('tienda_cart');
      if (savedCart) setCart(JSON.parse(savedCart));
    } catch {
      // Ignorar storage corrupto
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem('tienda_cart', JSON.stringify(cart));
  }, [cart, ready]);

  const setSession = (token: string, nextUser: User) => {
    localStorage.setItem('tienda_token', token);
    localStorage.setItem('tienda_user', JSON.stringify(nextUser));
    setUser(nextUser);
  };

  const logout = () => {
    localStorage.removeItem('tienda_token');
    localStorage.removeItem('tienda_user');
    setUser(null);
  };

  const addToCart = (product: Product, qty = 1): string | null => {
    if (product.stock <= 0) {
      return 'Este producto está agotado';
    }
    let error: string | null = null;
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      const currentQty = existing ? existing.quantity : 0;
      if (currentQty + qty > product.stock) {
        error = `Solo hay ${product.stock} unidad(es) disponibles`;
        return prev;
      }
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id
            ? { ...i, product, quantity: i.quantity + qty }
            : i,
        );
      }
      return [...prev, { product, quantity: qty }];
    });
    return error;
  };

  const updateQuantity = (productId: number, qty: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id !== productId) return item;
          const clamped = Math.max(0, Math.min(qty, item.product.stock));
          return { ...item, quantity: clamped };
        })
        .filter((item) => item.quantity > 0),
    );
  };

  const removeFromCart = (productId: number) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const clearCart = () => setCart([]);

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartTotal = cart.reduce(
    (acc, item) => acc + item.product.price * item.quantity,
    0,
  );

  return (
    <StoreContext.Provider
      value={{
        user,
        ready,
        cart,
        cartCount,
        cartTotal,
        setSession,
        logout,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore debe usarse dentro de StoreProvider');
  return ctx;
}
