# Proyecto 2: Tienda Virtual de Catálogo y Pedidos (`TiendaAppWeb`)

Solución académica Full Stack para explorar un catálogo de productos, gestionar carrito de compras, confirmar pedidos con cálculo de totales y control de stock en el servidor, y administrar catálogo/pedidos por perfil.

---

## 1. Justificación tecnológica

- **Frontend (`frontend/` · Next.js 15 + TypeScript + Tailwind CSS):** permite organizar rutas limpias por vista (catálogo, detalle, carrito, pedidos, administración y login), componentes reutilizables y diseño adaptable a escritorio y dispositivos móviles.
- **Backend (`backend/` · NestJS + TypeORM + Swagger):** ofrece arquitectura modular por recurso (`auth`, `categories`, `products`, `orders`), validación declarativa con `class-validator`, autenticación JWT con control de roles (`admin` / `customer`) y documentación OpenAPI automática en `/api/docs`.
- **Persistencia (`database/` · PostgreSQL 16):** garantiza integridad referencial mediante claves primarias/foráneas, restricciones `CHECK` sobre precios, cantidades y stock, e inventario consistente con transacciones y bloqueo pesimista (`FOR UPDATE`).

---

## 2. Perfiles de usuario y funcionalidades

- **Cliente (`customer`):** explorar catálogo, buscar por nombre, filtrar por categoría y rango de precio, ver detalle del producto, gestionar cantidades en el carrito, registrar pedidos con datos de entrega y consultar su historial de pedidos.
- **Administrador de catálogo (`admin`):** gestionar CRUD completo de categorías y productos, activar/desactivar productos, consultar todos los pedidos y actualizar su estado (`pending`, `confirmed`, `shipped`, `cancelled`).

---

## 3. Diagrama de Modelo Entidad-Relación

![ER](./er-diagram-database.png)

---

## 4. Lista de Endpoints REST

Prefijo global: `/api` · Documentación interactiva Swagger: `GET /api/docs`

| Recurso | Método y Ruta | Acceso | Descripción |
| :--- | :--- | :--- | :--- |
| Auth | `POST /api/auth/register` | Público | Registrar nuevo cliente |
| Auth | `POST /api/auth/login` | Público | Iniciar sesión y obtener JWT |
| Auth | `GET /api/auth/me` | Autenticado | Perfil del usuario actual |
| Categorías | `GET /api/categories` | Público | Listar categorías |
| Categorías | `GET /api/categories/:id` | Público | Obtener categoría por ID |
| Categorías | `POST /api/categories` | Admin | Crear categoría |
| Categorías | `PATCH /api/categories/:id` | Admin | Actualizar categoría |
| Categorías | `DELETE /api/categories/:id` | Admin | Eliminar categoría (bloquea si tiene productos) |
| Productos | `GET /api/products` | Público | Listar con filtros (`search`, `categoryId`, `minPrice`, `maxPrice`) |
| Productos | `GET /api/products/:id` | Público | Detalle de producto |
| Productos | `POST /api/products` | Admin | Crear producto |
| Productos | `PATCH /api/products/:id` | Admin | Editar producto |
| Productos | `DELETE /api/products/:id` | Admin | Eliminar producto (bloquea si tiene pedidos) |
| Pedidos | `POST /api/orders` | Autenticado | Confirmar pedido (calcula total y descuenta stock en servidor) |
| Pedidos | `GET /api/orders/my` | Autenticado | Historial de pedidos del cliente |
| Pedidos | `GET /api/orders` | Admin | Listar todos los pedidos |
| Pedidos | `GET /api/orders/:id` | Propietario / Admin | Consultar pedido específico |
| Pedidos | `PATCH /api/orders/:id/status` | Admin | Cambiar estado (restaura stock al cancelar) |

---

## 5. Requisitos para la ejecución

- Node.js 20+ y npm
- Docker Desktop (recomendado para PostgreSQL) o una instancia local de PostgreSQL 16

---

## 6. Ejecución (Solución Full Stack: Next.js + NestJS + PostgreSQL)

### 6.1 Ingreso a la carpeta del proyecto
1. Ingresar a la carpeta del proyecto:
   ```bash
   cd 2026-12-03_trabajo_final
   ```

### 6.2 Base de datos PostgreSQL
1. En la raíz del proyecto, copiar `.env.example` a `.env` y definir una contraseña local en `POSTGRES_PASSWORD`.
2. Levantar PostgreSQL (ejecuta automáticamente `database/init.sql` con tablas, restricciones, índices y datos iniciales del catálogo):
   ```bash
   docker compose up -d
   ```

### 6.3 Backend (NestJS)
1. Copiar `backend/.env.example` a `backend/.env` y completar `DB_PASSWORD`, `JWT_SECRET` y las contraseñas locales para `DEMO_ADMIN_PASSWORD` y `DEMO_CUSTOMER_PASSWORD`.
2. Instalar dependencias, cargar usuarios demo (`seed`) e iniciar la API:
   ```bash
   cd backend
   npm install
   npm run seed
   npm run start:dev
   ```
3. Verificar:
   - API REST: `http://localhost:3001/api/products`
   - Swagger UI: `http://localhost:3001/api/docs`

### 6.4 Frontend (Next.js)
1. En `frontend/.env.local` configurar modo API:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:3001/api
   NEXT_PUBLIC_DATA_MODE=api
   ```
2. Iniciar Next.js:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
3. Abrir `http://localhost:3000`.

### Cuentas de prueba (configuradas localmente vía `backend/.env`)
- **Administrador de catálogo:** `admin@tienda.local` (contraseña definida localmente en `DEMO_ADMIN_PASSWORD`)
- **Cliente:** `cliente@tienda.local` (contraseña definida localmente en `DEMO_CUSTOMER_PASSWORD`)

> Ninguna credencial real ni secreto se almacena en el repositorio.
