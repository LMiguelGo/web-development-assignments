'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { useStore } from '@/context/StoreContext';
import { IS_MOCK_MODE } from '@/lib/api';

export function Navbar() {
  const pathname = usePathname();
  const { user, cartCount, logout } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);

  const linkClass = (href: string) =>
    `px-3 py-2 rounded-md text-sm font-medium transition ${pathname === href
      ? 'bg-slate-900 text-white'
      : 'text-slate-700 hover:bg-slate-100'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-lg font-bold text-slate-900">
            TiendaAppWeb
          </Link>
          {IS_MOCK_MODE && (
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
              Modo Demo
            </span>
          )}
        </div>

        <nav className="hidden items-center gap-1 md:flex">
          <Link href="/" className={linkClass('/')}>
            Catálogo
          </Link>
          <Link href="/cart" className={linkClass('/cart')}>
            Carrito ({cartCount})
          </Link>
          {user && (
            <Link href="/orders" className={linkClass('/orders')}>
              Mis Pedidos
            </Link>
          )}
          {(user?.role === 'admin' || IS_MOCK_MODE) && (
            <Link href="/admin" className={linkClass('/admin')}>
              Administración
            </Link>
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <span className="text-sm text-slate-600">
                {user.name}{' '}
                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-slate-700">
                  {user.role === 'admin' ? 'Admin' : 'Cliente'}
                </span>
              </span>
              <button
                onClick={logout}
                className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Salir
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="rounded-md bg-blue-600 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              Iniciar sesión
            </Link>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 md:hidden"
          aria-label="Abrir menú"
        >
          {menuOpen ? 'Cerrar' : `Menú (${cartCount})`}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-2">
            <Link href="/" onClick={() => setMenuOpen(false)} className={linkClass('/')}>
              Catálogo
            </Link>
            <Link href="/cart" onClick={() => setMenuOpen(false)} className={linkClass('/cart')}>
              Carrito ({cartCount})
            </Link>
            {user && (
              <Link
                href="/orders"
                onClick={() => setMenuOpen(false)}
                className={linkClass('/orders')}
              >
                Mis Pedidos
              </Link>
            )}
            {(user?.role === 'admin' || IS_MOCK_MODE) && (
              <Link
                href="/admin"
                onClick={() => setMenuOpen(false)}
                className={linkClass('/admin')}
              >
                Administración
              </Link>
            )}
            <div className="mt-2 border-t border-slate-100 pt-2">
              {user ? (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">{user.name}</span>
                  <button
                    onClick={() => {
                      logout();
                      setMenuOpen(false);
                    }}
                    className="rounded-md border border-slate-300 px-3 py-1.5 text-sm text-slate-700"
                  >
                    Salir
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-md bg-blue-600 px-3 py-2 text-center text-sm font-medium text-white"
                >
                  Iniciar sesión
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
