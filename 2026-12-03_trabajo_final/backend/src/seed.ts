import 'dotenv/config';
import * as bcrypt from 'bcryptjs';
import { DataSource } from 'typeorm';
import { Category } from './entities/category.entity';
import { OrderItem } from './entities/order-item.entity';
import { Order } from './entities/order.entity';
import { Product } from './entities/product.entity';
import { User } from './entities/user.entity';

async function runSeed() {
  const adminEmail = process.env.DEMO_ADMIN_EMAIL || 'admin@tienda.local';
  const adminPassword = process.env.DEMO_ADMIN_PASSWORD;
  const customerEmail =
    process.env.DEMO_CUSTOMER_EMAIL || 'cliente@tienda.local';
  const customerPassword = process.env.DEMO_CUSTOMER_PASSWORD;

  if (!adminPassword || !customerPassword) {
    throw new Error(
      'Define DEMO_ADMIN_PASSWORD y DEMO_CUSTOMER_PASSWORD en backend/.env antes de ejecutar el seed.',
    );
  }

  const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || '5432'),
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    entities: [User, Category, Product, Order, OrderItem],
    synchronize: false,
  });

  await dataSource.initialize();

  try {
    const userRepo = dataSource.getRepository(User);

    const existingAdmin = await userRepo.findOne({
      where: { email: adminEmail },
    });
    if (!existingAdmin) {
      await userRepo.save(
        userRepo.create({
          name: 'Administrador Catálogo',
          email: adminEmail,
          passwordHash: await bcrypt.hash(adminPassword, 10),
          role: 'admin',
        }),
      );
      console.log(`Usuario admin creado: ${adminEmail}`);
    }

    const existingCustomer = await userRepo.findOne({
      where: { email: customerEmail },
    });
    if (!existingCustomer) {
      await userRepo.save(
        userRepo.create({
          name: 'Cliente Demo',
          email: customerEmail,
          passwordHash: await bcrypt.hash(customerPassword, 10),
          role: 'customer',
        }),
      );
      console.log(`Usuario cliente creado: ${customerEmail}`);
    }

    // Pedido inicial de ejemplo si no hay pedidos aún
    const orderRepo = dataSource.getRepository(Order);
    const productRepo = dataSource.getRepository(Product);
    const itemRepo = dataSource.getRepository(OrderItem);

    const orderCount = await orderRepo.count();
    const customer = await userRepo.findOne({
      where: { email: customerEmail },
    });
    const firstProduct = await productRepo.findOne({ where: { id: 1 } });

    if (orderCount === 0 && customer && firstProduct) {
      const unitPrice = Number(firstProduct.price);
      const order = await orderRepo.save(
        orderRepo.create({
          userId: customer.id,
          status: 'confirmed',
          total: unitPrice,
          shippingName: customer.name,
          shippingAddress: 'Cra 15 # 80-45, Bogotá',
          shippingPhone: '3005550101',
          notes: 'Pedido inicial de demostración',
        }),
      );
      await itemRepo.save(
        itemRepo.create({
          orderId: order.id,
          productId: firstProduct.id,
          quantity: 1,
          unitPrice,
          subtotal: unitPrice,
        }),
      );
      console.log(`Pedido de demostración #${order.id} creado.`);
    }

    console.log('Seed completado correctamente.');
  } finally {
    await dataSource.destroy();
  }
}

runSeed().catch((err) => {
  console.error('Error ejecutando seed:', err);
  process.exit(1);
});
