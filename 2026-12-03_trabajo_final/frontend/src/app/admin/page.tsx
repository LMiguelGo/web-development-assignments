'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useStore } from '@/context/StoreContext';
import { IS_MOCK_MODE, api, formatCOP } from '@/lib/api';
import { Category, Order, OrderStatus, Product } from '@/lib/types';

type Tab = 'orders' | 'products' | 'categories';

export default function AdminPage() {
  const { user, ready } = useStore();
  const [tab, setTab] = useState<Tab>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Formulario de producto
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodStock, setProdStock] = useState('');
  const [prodCategoryId, setProdCategoryId] = useState('');
  const [prodImage, setProdImage] = useState('/images/product-default.svg');
  const [prodActive, setProdActive] = useState(true);

  // Formulario de categoría
  const [editingCatId, setEditingCatId] = useState<number | null>(null);
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');

  const canAccess = user?.role === 'admin' || IS_MOCK_MODE;

  const loadAll = async () => {
    setLoading(true);
    try {
      const [ords, prods, cats] = await Promise.all([
        api.getAllOrders(),
        api.getProducts({ includeInactive: true }),
        api.getCategories(),
      ]);
      setOrders(ords);
      setProducts(prods);
      setCategories(cats);
      if (!prodCategoryId && cats.length > 0) {
        setProdCategoryId(String(cats[0].id));
      }
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Error cargando panel administrativo',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!ready) return;
    if (canAccess) loadAll();
    else setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, canAccess]);

  const handleOrderStatus = async (orderId: number, status: OrderStatus) => {
    setFeedback(null);
    try {
      await api.updateOrderStatus(orderId, status);
      setFeedback({ type: 'ok', text: `Pedido #${orderId} actualizado a "${status}"` });
      await loadAll();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Error actualizando pedido',
      });
    }
  };

  const resetProductForm = () => {
    setEditingProductId(null);
    setProdName('');
    setProdDesc('');
    setProdPrice('');
    setProdStock('');
    setProdImage('/images/product-default.svg');
    setProdActive(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const price = Number(prodPrice);
    const stock = Number(prodStock);
    if (Number.isNaN(price) || price < 0 || !Number.isInteger(stock) || stock < 0) {
      setFeedback({ type: 'err', text: 'Precio o stock inválido' });
      return;
    }

    try {
      const payload = {
        categoryId: Number(prodCategoryId),
        name: prodName.trim(),
        description: prodDesc.trim(),
        price,
        stock,
        imageUrl: prodImage.trim() || '/images/product-default.svg',
        active: prodActive,
      };
      if (editingProductId) {
        await api.updateProduct(editingProductId, payload);
        setFeedback({ type: 'ok', text: 'Producto actualizado correctamente' });
      } else {
        await api.createProduct(payload);
        setFeedback({ type: 'ok', text: 'Producto creado correctamente' });
      }
      resetProductForm();
      await loadAll();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Error guardando producto',
      });
    }
  };

  const startEditProduct = (p: Product) => {
    setEditingProductId(p.id);
    setProdName(p.name);
    setProdDesc(p.description);
    setProdPrice(String(p.price));
    setProdStock(String(p.stock));
    setProdCategoryId(String(p.categoryId));
    setProdImage(p.imageUrl);
    setProdActive(p.active);
    setTab('products');
  };

  const handleDeleteProduct = async (id: number) => {
    setFeedback(null);
    try {
      await api.deleteProduct(id);
      setFeedback({ type: 'ok', text: 'Producto eliminado' });
      await loadAll();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'No se pudo eliminar el producto',
      });
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      if (editingCatId) {
        await api.updateCategory(editingCatId, {
          name: catName.trim(),
          description: catDesc.trim(),
        });
        setFeedback({ type: 'ok', text: 'Categoría actualizada' });
      } else {
        await api.createCategory({
          name: catName.trim(),
          description: catDesc.trim(),
        });
        setFeedback({ type: 'ok', text: 'Categoría creada' });
      }
      setEditingCatId(null);
      setCatName('');
      setCatDesc('');
      await loadAll();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Error guardando categoría',
      });
    }
  };

  const handleDeleteCategory = async (id: number) => {
    setFeedback(null);
    try {
      await api.deleteCategory(id);
      setFeedback({ type: 'ok', text: 'Categoría eliminada' });
      await loadAll();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Error eliminando categoría',
      });
    }
  };

  if (!ready || loading) {
    return (
      <div className="h-48 animate-pulse rounded-xl border border-slate-200 bg-slate-100" />
    );
  }

  if (!canAccess) {
    return (
      <div className="rounded-xl border border-rose-200 bg-white p-8 text-center">
        <p className="font-semibold text-rose-700">
          Acceso restringido a administradores de catálogo.
        </p>
        <Link
          href="/login"
          className="mt-4 inline-block rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white"
        >
          Iniciar sesión como administrador
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-900">Panel Administrativo</h1>
        <div className="flex gap-2">
          {(['orders', 'products', 'categories'] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`rounded-lg px-4 py-2 text-sm font-medium ${
                tab === t
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              {t === 'orders' ? 'Pedidos' : t === 'products' ? 'Productos' : 'Categorías'}
            </button>
          ))}
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-lg border p-3 text-sm font-medium ${
            feedback.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
              : 'border-rose-200 bg-rose-50 text-rose-700'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <p className="rounded-xl border bg-white p-6 text-slate-600">
              No hay pedidos registrados aún.
            </p>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <h2 className="font-bold text-slate-900">
                      Pedido #{order.id} · {order.shippingName}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {order.shippingAddress} · Tel: {order.shippingPhone} ·{' '}
                      {new Date(order.createdAt).toLocaleString('es-CO')}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-bold text-slate-900">
                      {formatCOP(order.total)}
                    </span>
                    <select
                      value={order.status}
                      onChange={(e) =>
                        handleOrderStatus(order.id, e.target.value as OrderStatus)
                      }
                      className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                    >
                      <option value="pending">Pendiente</option>
                      <option value="confirmed">Confirmado</option>
                      <option value="shipped">Enviado</option>
                      <option value="cancelled">Cancelado</option>
                    </select>
                  </div>
                </div>

                <ul className="mt-3 space-y-1 text-sm text-slate-700">
                  {order.items.map((item) => (
                    <li key={item.id} className="flex justify-between">
                      <span>
                        {item.product?.name || `Producto #${item.productId}`} ×{' '}
                        {item.quantity}
                      </span>
                      <span>{formatCOP(item.subtotal)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'products' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <form
            onSubmit={handleSaveProduct}
            className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <h2 className="text-lg font-bold text-slate-900">
              {editingProductId ? `Editar Producto #${editingProductId}` : 'Nuevo Producto'}
            </h2>
            <input
              type="text"
              required
              value={prodName}
              onChange={(e) => setProdName(e.target.value)}
              placeholder="Nombre del producto"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <select
              required
              value={prodCategoryId}
              onChange={(e) => setProdCategoryId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <textarea
              required
              rows={2}
              value={prodDesc}
              onChange={(e) => setProdDesc(e.target.value)}
              placeholder="Descripción"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                required
                min={0}
                value={prodPrice}
                onChange={(e) => setProdPrice(e.target.value)}
                placeholder="Precio"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="number"
                required
                min={0}
                value={prodStock}
                onChange={(e) => setProdStock(e.target.value)}
                placeholder="Stock"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <input
              type="text"
              value={prodImage}
              onChange={(e) => setProdImage(e.target.value)}
              placeholder="URL imagen (/images/...)"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={prodActive}
                onChange={(e) => setProdActive(e.target.checked)}
              />
              Producto activo en catálogo
            </label>
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                {editingProductId ? 'Actualizar' : 'Crear'}
              </button>
              {editingProductId && (
                <button
                  type="button"
                  onClick={resetProductForm}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>

          <div className="space-y-3 lg:col-span-2">
            {products.map((p) => (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div>
                  <p className="font-semibold text-slate-900">
                    {p.name}{' '}
                    {!p.active && (
                      <span className="rounded bg-slate-200 px-2 py-0.5 text-xs text-slate-700">
                        Inactivo
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-slate-600">
                    {p.category?.name} · {formatCOP(p.price)} · Stock: {p.stock}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => startEditProduct(p)}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium hover:bg-slate-100"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteProduct(p.id)}
                    className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'categories' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <form
            onSubmit={handleSaveCategory}
            className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <h2 className="text-lg font-bold text-slate-900">
              {editingCatId ? `Editar Categoría #${editingCatId}` : 'Nueva Categoría'}
            </h2>
            <input
              type="text"
              required
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder="Nombre de categoría"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={catDesc}
              onChange={(e) => setCatDesc(e.target.value)}
              placeholder="Descripción breve"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                {editingCatId ? 'Actualizar' : 'Crear'}
              </button>
              {editingCatId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingCatId(null);
                    setCatName('');
                    setCatDesc('');
                  }}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>

          <div className="space-y-3 lg:col-span-2">
            {categories.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div>
                  <p className="font-semibold text-slate-900">{c.name}</p>
                  <p className="text-xs text-slate-600">{c.description || 'Sin descripción'}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCatId(c.id);
                      setCatName(c.name);
                      setCatDesc(c.description || '');
                    }}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium hover:bg-slate-100"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(c.id)}
                    className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
