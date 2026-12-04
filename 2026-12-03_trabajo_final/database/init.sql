-- Esquema relacional para Proyecto 2: Tienda Virtual de Catálogo y Pedidos
-- Motor: PostgreSQL 16

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'customer' CHECK (role IN ('admin', 'customer')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description VARCHAR(255),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    category_id INTEGER NOT NULL REFERENCES categories (id) ON DELETE RESTRICT,
    name VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
    stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    image_url VARCHAR(255) NOT NULL DEFAULT '/images/product-default.svg',
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
    status VARCHAR(20) NOT NULL DEFAULT 'confirmed' CHECK (
        status IN (
            'pending',
            'confirmed',
            'shipped',
            'cancelled'
        )
    ),
    total NUMERIC(10, 2) NOT NULL CHECK (total >= 0),
    shipping_name VARCHAR(120) NOT NULL,
    shipping_address VARCHAR(255) NOT NULL,
    shipping_phone VARCHAR(40) NOT NULL,
    notes VARCHAR(255),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_items (
    id SERIAL PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
    product_id INTEGER NOT NULL REFERENCES products (id) ON DELETE RESTRICT,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(10, 2) NOT NULL CHECK (unit_price >= 0),
    subtotal NUMERIC(10, 2) NOT NULL CHECK (subtotal >= 0)
);

-- Índices para consultas frecuentes
CREATE INDEX IF NOT EXISTS idx_products_category_id ON products (category_id);

CREATE INDEX IF NOT EXISTS idx_products_active ON products (active);

CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders (user_id);

CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items (order_id);

-- Datos iniciales de catálogo
INSERT INTO
    categories (id, name, description)
VALUES (
        1,
        'Tecnología',
        'Equipos y periféricos de cómputo'
    ),
    (
        2,
        'Accesorios',
        'Complementos diarios para trabajo y estudio'
    ),
    (
        3,
        'Hogar y Oficina',
        'Artículos ergonómicos y de escritorio'
    ),
    (
        4,
        'Papelería',
        'Cuadernos, escritura y organización'
    ) ON CONFLICT (name) DO NOTHING;

SELECT setval (
        'categories_id_seq', COALESCE(
            (
                SELECT MAX(id)
                FROM categories
            ), 1
        )
    );

INSERT INTO
    products (
        id,
        category_id,
        name,
        description,
        price,
        stock,
        image_url,
        active
    )
VALUES (
        1,
        1,
        'Teclado Mecánico Compacto',
        'Teclado 75% con switches táctiles silenciosos y retroiluminación blanca.',
        249900.00,
        12,
        '/images/teclado.jpg',
        TRUE
    ),
    (
        2,
        1,
        'Mouse Inalámbrico Ergonómico',
        'Mouse recargable USB-C con 6 botones programables y sensor óptico preciso.',
        129900.00,
        18,
        '/images/mouse.webp',
        TRUE
    ),
    (
        3,
        1,
        'Audífonos Over-Ear Studio',
        'Auriculares cerrados con micrófono desmontable y cable trenzado.',
        319000.00,
        7,
        '/images/audifonos.jpg',
        TRUE
    ),
    (
        4,
        2,
        'Hub USB-C 7 en 1',
        'Adaptador multipuerto con HDMI 4K, lector SD y carga rápida PD.',
        145000.00,
        15,
        '/images/hub.webp',
        TRUE
    ),
    (
        5,
        2,
        'Mochila Antirrobo 15.6"',
        'Mochila impermeable con compartimento acolchado para portátil.',
        189000.00,
        9,
        '/images/mochila.webp',
        TRUE
    ),
    (
        6,
        3,
        'Soporte Ajustable para Laptop',
        'Base de aluminio plegable con 6 niveles de inclinación.',
        89900.00,
        20,
        '/images/soporte.webp',
        TRUE
    ),
    (
        7,
        3,
        'Lámpara LED de Escritorio',
        'Lámpara regulable con 3 temperaturas de color y brazo articulado.',
        115000.00,
        4,
        '/images/lampara.webp',
        TRUE
    ),
    (
        8,
        4,
        'Cuaderno Punteado A5',
        'Libreta tapa dura de 192 páginas papel 100g ideal para apuntes.',
        42000.00,
        30,
        '/images/cuaderno.jpg',
        TRUE
    ),
    (
        9,
        4,
        'Set de Bolígrafos Gel x6',
        'Tinta negra de secado rápido punta fina 0.5mm.',
        28500.00,
        0,
        '/images/boligrafos.webp',
        TRUE
    ) ON CONFLICT (id) DO NOTHING;

SELECT setval (
        'products_id_seq', COALESCE(
            (
                SELECT MAX(id)
                FROM products
            ), 1
        )
    );