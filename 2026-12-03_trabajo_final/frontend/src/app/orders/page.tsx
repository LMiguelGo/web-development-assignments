'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useStore } from '@/context/StoreContext';
import { api, formatCOP } from '@/lib/api';
import { Order, OrderStatus } from '@/lib/types';

const STATUS_BADGE: Record<OrderStatus, string> = {
  pending: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-blue-100 text-blue-800',
  shipped: 'bg-emerald-100 text-emerald-800',
  cancelled: 'bg-rose-100 text-rose-800',
};

const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: 'Pendiente',
  confirmed: 'Confirmado',
  shipped: 'Enviado',
  cancelled: 'Cancelado',
};

export default function OrdersPage() {
  const { user, ready } = useStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!ready) return;
    if (!user) {
      setLoading(false);
      return;
    }
    api
      .getMyOrders()
      .then(setOrders)
      .catch((err) =>
        setError(err instanceof Error ? err.message : 'Error cargando pedidos'),
      )
      .finally(() => setLoading(false));
  }, [ready, user]);

  if (!ready || loading) {
    return (
      <div className="h-48 animate-pulse rounded-xl border border-slate-200 bg-slate-100" />
    );
  }

  if (!user) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <p className="text-slate-700">Inicia sesión para consultar tu historial de pedidos.</p>
        <Link
          href="/login"
          className="mt-4 inline-block rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white"
        >
          Iniciar sesión
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-slate-900">Mis Pedidos</h1>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <p className="text-slate-600">Aún no has realizado pedidos.</p>
          <Link
            href="/"
            className="mt-3 inline-block rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white"
          >
            Ir al catálogo
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <article
              key={order.id}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h2 className="font-bold text-slate-900">Pedido #{order.id}</h2>
                  <p className="text-xs text-slate-500">
                    {new Date(order.createdAt).toLocaleString('es-CO')} · Envío a:{' '}
                    {order.shippingAddress}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      STATUS_BADGE[order.status]
                    }`}
                  >
                    {STATUS_LABEL[order.status]}
                  </span>
                  <span className="text-base font-bold text-slate-900">
                    {formatCOP(order.total)}
                  </span>
                </div>
              </div>

              <ul className="mt-3 space-y-1.5 text-sm text-slate-700">
                {order.items.map((item) => (
                  <li key={item.id} className="flex justify-between">
                    <span>
                      {item.product?.name || `Producto #${item.productId}`} ×{' '}
                      {item.quantity} ({formatCOP(item.unitPrice)} c/u)
                    </span>
                    <span className="font-medium">{formatCOP(item.subtotal)}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
