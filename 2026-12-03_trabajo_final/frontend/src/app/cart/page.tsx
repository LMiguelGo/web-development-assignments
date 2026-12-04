'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useStore } from '@/context/StoreContext';
import { IS_MOCK_MODE, api, formatCOP } from '@/lib/api';
import { Order } from '@/lib/types';

export default function CartPage() {
  const { user, cart, cartTotal, updateQuantity, removeFromCart, clearCart } = useStore();

  const [shippingName, setShippingName] = useState(user?.name || '');
  const [shippingAddress, setShippingAddress] = useState('');
  const [shippingPhone, setShippingPhone] = useState('');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (cart.length === 0) {
      setError('Tu carrito está vacío.');
      return;
    }
    if (!user && !IS_MOCK_MODE) {
      setError('Debes iniciar sesión antes de confirmar tu pedido.');
      return;
    }
    if (!shippingName.trim() || shippingName.trim().length < 3) {
      setError('Ingresa el nombre completo de quien recibe (mínimo 3 caracteres).');
      return;
    }
    if (!shippingAddress.trim() || shippingAddress.trim().length < 5) {
      setError('Ingresa una dirección de entrega válida.');
      return;
    }
    if (!/^[0-9+\-\s]{7,20}$/.test(shippingPhone.trim())) {
      setError('Ingresa un teléfono de contacto válido (7 a 20 dígitos).');
      return;
    }

    setSubmitting(true);
    try {
      const order = await api.createOrder({
        items: cart.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
        })),
        shippingName: shippingName.trim(),
        shippingAddress: shippingAddress.trim(),
        shippingPhone: shippingPhone.trim(),
        notes: notes.trim() || undefined,
      });
      setConfirmedOrder(order);
      clearCart();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo registrar el pedido');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-2xl rounded-xl border border-emerald-200 bg-white p-6 shadow-sm">
        <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
          Pedido confirmado #{confirmedOrder.id}
        </span>
        <h1 className="mt-3 text-2xl font-bold text-slate-900">
          ¡Gracias por tu pedido!
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Entrega para <strong>{confirmedOrder.shippingName}</strong> en{' '}
          {confirmedOrder.shippingAddress}.
        </p>

        <div className="mt-4 divide-y divide-slate-100 rounded-lg border border-slate-200">
          {confirmedOrder.items.map((item) => (
            <div key={item.id} className="flex items-center justify-between p-3 text-sm">
              <span>
                {item.product?.name || `Producto #${item.productId}`} × {item.quantity}
              </span>
              <span className="font-semibold">{formatCOP(item.subtotal)}</span>
            </div>
          ))}
          <div className="flex items-center justify-between bg-slate-50 p-3 text-base font-bold">
            <span>Total calculado</span>
            <span>{formatCOP(confirmedOrder.total)}</span>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href="/orders"
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            Ver mis pedidos
          </Link>
          <Link
            href="/"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Seguir comprando
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Carrito y Confirmación</h1>

      {cart.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-slate-600">No hay productos en tu carrito.</p>
          <Link
            href="/"
            className="mt-3 inline-block rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Explorar catálogo
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-3 lg:col-span-2">
            {cart.map((item) => (
              <div
                key={item.product.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={item.product.imageUrl || '/images/product-default.svg'}
                    alt={item.product.name}
                    className="h-16 w-20 rounded-lg object-cover"
                  />
                  <div>
                    <Link
                      href={`/products/${item.product.id}`}
                      className="font-semibold text-slate-900 hover:text-blue-600"
                    >
                      {item.product.name}
                    </Link>
                    <p className="text-sm text-slate-600">
                      {formatCOP(item.product.price)} c/u · Disponible: {item.product.stock}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <div className="flex items-center rounded-lg border border-slate-300">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                      className="px-3 py-1 text-sm font-bold hover:bg-slate-100"
                    >
                      -
                    </button>
                    <span className="px-3 py-1 text-sm font-medium">{item.quantity}</span>
                    <button
                      type="button"
                      disabled={item.quantity >= item.product.stock}
                      onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                      className="px-3 py-1 text-sm font-bold hover:bg-slate-100 disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>

                  <span className="w-24 text-right text-sm font-bold text-slate-900">
                    {formatCOP(item.product.price * item.quantity)}
                  </span>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item.product.id)}
                    className="text-sm font-medium text-rose-600 hover:underline"
                  >
                    Quitar
                  </button>
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleCheckout}
            className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <h2 className="text-lg font-bold text-slate-900">Datos de entrega</h2>

            {!user && !IS_MOCK_MODE && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                Para registrar el pedido debes{' '}
                <Link href="/login" className="font-semibold underline">
                  iniciar sesión
                </Link>
                .
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Nombre completo *
              </label>
              <input
                type="text"
                required
                value={shippingName}
                onChange={(e) => setShippingName(e.target.value)}
                placeholder="Ej. Laura Gómez"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Dirección de entrega *
              </label>
              <input
                type="text"
                required
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="Calle 45 # 12-30, Apto 402"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Teléfono de contacto *
              </label>
              <input
                type="tel"
                required
                value={shippingPhone}
                onChange={(e) => setShippingPhone(e.target.value)}
                placeholder="3001234567"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Notas adicionales (opcional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Entregar en portería..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="border-t border-slate-200 pt-3">
              <div className="flex items-center justify-between text-sm text-slate-600">
                <span>Subtotal estimado</span>
                <span className="text-lg font-bold text-slate-900">
                  {formatCOP(cartTotal)}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                El total definitivo se valida y calcula en el servidor al confirmar.
              </p>
            </div>

            {error && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:bg-slate-400"
            >
              {submitting ? 'Confirmando pedido...' : 'Confirmar pedido'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
