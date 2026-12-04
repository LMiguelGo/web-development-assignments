'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useStore } from '@/context/StoreContext';
import { formatCOP } from '@/lib/api';
import { Product } from '@/lib/types';

export function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useStore();
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleAdd = () => {
    const err = addToCart(product, 1);
    if (err) {
      setFeedback({ type: 'err', text: err });
    } else {
      setFeedback({ type: 'ok', text: 'Agregado al carrito' });
    }
    setTimeout(() => setFeedback(null), 2000);
  };

  const available = product.stock > 0;

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      <Link href={`/products/${product.id}`} className="block bg-slate-100">
        <img
          src={product.imageUrl || '/images/product-default.svg'}
          alt={product.name}
          className="h-44 w-full object-cover"
        />
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
            {product.category?.name || 'General'}
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              available
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-rose-50 text-rose-700'
            }`}
          >
            {available ? `Stock: ${product.stock}` : 'Agotado'}
          </span>
        </div>

        <Link
          href={`/products/${product.id}`}
          className="text-base font-semibold text-slate-900 hover:text-blue-600"
        >
          {product.name}
        </Link>

        <p className="mt-1 line-clamp-2 flex-1 text-sm text-slate-600">
          {product.description}
        </p>

        <div className="mt-4 flex items-center justify-between gap-2">
          <span className="text-lg font-bold text-slate-900">
            {formatCOP(product.price)}
          </span>
          <button
            type="button"
            disabled={!available}
            onClick={handleAdd}
            className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {available ? 'Agregar' : 'Sin stock'}
          </button>
        </div>

        {feedback && (
          <p
            className={`mt-2 text-xs font-medium ${
              feedback.type === 'ok' ? 'text-emerald-700' : 'text-rose-600'
            }`}
          >
            {feedback.text}
          </p>
        )}
      </div>
    </article>
  );
}
