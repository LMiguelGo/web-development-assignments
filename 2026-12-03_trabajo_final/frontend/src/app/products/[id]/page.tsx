'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useStore } from '@/context/StoreContext';
import { api, formatCOP } from '@/lib/api';
import { Product } from '@/lib/types';

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const { addToCart } = useStore();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    const id = Number(params.id);
    if (!Number.isInteger(id) || id <= 0) {
      setError('Identificador de producto inválido');
      setLoading(false);
      return;
    }

    api
      .getProduct(id)
      .then((data) => {
        setProduct(data);
        setQuantity(data.stock > 0 ? 1 : 0);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'No se pudo cargar el producto');
      })
      .finally(() => setLoading(false));
  }, [params.id]);

  const handleAdd = () => {
    if (!product) return;
    if (quantity < 1 || quantity > product.stock) {
      setMessage({
        type: 'err',
        text: `Ingresa una cantidad entre 1 y ${product.stock}`,
      });
      return;
    }
    const err = addToCart(product, quantity);
    if (err) {
      setMessage({ type: 'err', text: err });
    } else {
      setMessage({ type: 'ok', text: 'Producto agregado al carrito correctamente' });
    }
  };

  if (loading) {
    return (
      <div className="h-80 animate-pulse rounded-xl border border-slate-200 bg-slate-100" />
    );
  }

  if (error || !product) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-6">
        <p className="font-medium text-rose-700">{error || 'Producto no encontrado'}</p>
        <Link href="/" className="mt-3 inline-block text-sm font-medium text-blue-600 underline">
          Volver al catálogo
        </Link>
      </div>
    );
  }

  const available = product.stock > 0 && product.active;

  return (
    <div className="space-y-4">
      <Link href="/" className="inline-block text-sm font-medium text-slate-600 hover:text-slate-900">
        ← Volver al catálogo
      </Link>

      <div className="grid grid-cols-1 gap-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm md:grid-cols-2">
        <div className="overflow-hidden rounded-lg bg-slate-100">
          <img
            src={product.imageUrl || '/images/product-default.svg'}
            alt={product.name}
            className="h-72 w-full object-cover md:h-96"
          />
        </div>

        <div className="flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <span className="inline-block rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
              {product.category?.name || 'Categoría'}
            </span>
            <h1 className="text-2xl font-bold text-slate-900">{product.name}</h1>
            <p className="text-2xl font-bold text-blue-600">{formatCOP(product.price)}</p>
            <p className="text-sm leading-relaxed text-slate-600">{product.description}</p>
            <p
              className={`text-sm font-semibold ${
                available ? 'text-emerald-700' : 'text-rose-700'
              }`}
            >
              {available
                ? `Disponibilidad: ${product.stock} unidad(es)`
                : 'Producto agotado o inactivo'}
            </p>
          </div>

          <div className="space-y-3 border-t border-slate-100 pt-4">
            <div className="flex items-center gap-3">
              <label htmlFor="qty" className="text-sm font-medium text-slate-700">
                Cantidad:
              </label>
              <input
                id="qty"
                type="number"
                min={1}
                max={Math.max(1, product.stock)}
                disabled={!available}
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-24 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={!available}
                onClick={handleAdd}
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                Agregar al carrito
              </button>
              <Link
                href="/cart"
                className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                Ir al carrito
              </Link>
            </div>

            {message && (
              <p
                className={`text-sm font-medium ${
                  message.type === 'ok' ? 'text-emerald-700' : 'text-rose-600'
                }`}
              >
                {message.text}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
