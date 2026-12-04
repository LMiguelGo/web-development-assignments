import type { Metadata } from 'next';
import { Navbar } from '@/components/Navbar';
import { StoreProvider } from '@/context/StoreContext';
import './globals.css';

export const metadata: Metadata = {
  title: 'TiendaCampus | Catálogo y Pedidos',
  description: 'Tienda virtual académica con Next.js, NestJS y PostgreSQL',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="min-h-screen antialiased">
        <StoreProvider>
          <Navbar />
          <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
        </StoreProvider>
      </body>
    </html>
  );
}
