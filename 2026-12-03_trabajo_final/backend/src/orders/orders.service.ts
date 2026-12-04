import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { OrderItem } from '../entities/order-item.entity';
import { Order } from '../entities/order.entity';
import { Product } from '../entities/product.entity';
import { User } from '../entities/user.entity';
import { CreateOrderDto, UpdateOrderStatusDto } from './dto/order.dto';

@Injectable()
export class OrdersService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Order)
    private readonly ordersRepo: Repository<Order>,
  ) {}

  async create(user: User, dto: CreateOrderDto) {
    // Agrupar cantidades si un mismo producto aparece repetido
    const qtyByProduct = new Map<number, number>();
    for (const item of dto.items) {
      qtyByProduct.set(
        item.productId,
        (qtyByProduct.get(item.productId) ?? 0) + item.quantity,
      );
    }

    const sortedProductIds = Array.from(qtyByProduct.keys()).sort(
      (a, b) => a - b,
    );

    const savedOrderId = await this.dataSource.transaction(async (manager) => {
      const productRepo = manager.getRepository(Product);
      const orderRepo = manager.getRepository(Order);
      const itemRepo = manager.getRepository(OrderItem);

      let total = 0;
      const orderItemsToSave: Partial<OrderItem>[] = [];

      for (const productId of sortedProductIds) {
        const quantity = qtyByProduct.get(productId)!;
        const product = await productRepo
          .createQueryBuilder('p')
          .setLock('pessimistic_write')
          .where('p.id = :id', { id: productId })
          .getOne();

        if (!product) {
          throw new NotFoundException(`Producto #${productId} no encontrado`);
        }
        if (!product.active) {
          throw new BadRequestException(
            `El producto "${product.name}" no está disponible`,
          );
        }
        if (product.stock < quantity) {
          throw new ConflictException(
            `Stock insuficiente para "${product.name}". Disponible: ${product.stock}, solicitado: ${quantity}`,
          );
        }

        const unitPrice = Number(product.price);
        const subtotal = Number((unitPrice * quantity).toFixed(2));
        total = Number((total + subtotal).toFixed(2));

        product.stock -= quantity;
        await productRepo.save(product);

        orderItemsToSave.push({
          productId: product.id,
          quantity,
          unitPrice,
          subtotal,
        });
      }

      const order = orderRepo.create({
        userId: user.id,
        status: 'confirmed',
        total,
        shippingName: dto.shippingName.trim(),
        shippingAddress: dto.shippingAddress.trim(),
        shippingPhone: dto.shippingPhone.trim(),
        notes: dto.notes?.trim() || null,
      });
      const savedOrder = await orderRepo.save(order);

      const items = orderItemsToSave.map((item) =>
        itemRepo.create({
          ...item,
          orderId: savedOrder.id,
        }),
      );
      await itemRepo.save(items);

      return savedOrder.id;
    });

    return this.findOne(savedOrderId, user);
  }

  findMine(userId: number) {
    return this.ordersRepo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  findAll() {
    return this.ordersRepo.find({
      relations: ['user', 'items', 'items.product'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: number, user: User) {
    const order = await this.ordersRepo.findOne({
      where: { id },
      relations: ['user', 'items', 'items.product'],
    });
    if (!order) {
      throw new NotFoundException(`Pedido #${id} no encontrado`);
    }
    if (user.role !== 'admin' && order.userId !== user.id) {
      throw new ForbiddenException('No tienes acceso a este pedido');
    }
    return order;
  }

  async updateStatus(id: number, dto: UpdateOrderStatusDto) {
    await this.dataSource.transaction(async (manager) => {
      const orderRepo = manager.getRepository(Order);
      const productRepo = manager.getRepository(Product);

      const order = await orderRepo.findOne({
        where: { id },
        relations: ['items'],
      });
      if (!order) {
        throw new NotFoundException(`Pedido #${id} no encontrado`);
      }
      if (order.status === 'cancelled' && dto.status !== 'cancelled') {
        throw new ConflictException(
          'Un pedido cancelado no puede cambiar a otro estado',
        );
      }

      // Si se cancela un pedido activo, restaurar inventario de forma consistente
      if (dto.status === 'cancelled' && order.status !== 'cancelled') {
        for (const item of order.items) {
          const product = await productRepo
            .createQueryBuilder('p')
            .setLock('pessimistic_write')
            .where('p.id = :id', { id: item.productId })
            .getOne();
          if (product) {
            product.stock += item.quantity;
            await productRepo.save(product);
          }
        }
      }

      order.status = dto.status;
      await orderRepo.save(order);
    });

    return this.ordersRepo.findOne({
      where: { id },
      relations: ['user', 'items', 'items.product'],
    });
  }
}
