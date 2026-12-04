import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from '../entities/category.entity';
import { OrderItem } from '../entities/order-item.entity';
import { Product } from '../entities/product.entity';
import {
  CreateProductDto,
  ProductQueryDto,
  UpdateProductDto,
} from './dto/product.dto';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productsRepo: Repository<Product>,
    @InjectRepository(Category)
    private readonly categoriesRepo: Repository<Category>,
    @InjectRepository(OrderItem)
    private readonly orderItemsRepo: Repository<OrderItem>,
  ) {}

  async findAll(query: ProductQueryDto) {
    if (
      query.minPrice !== undefined &&
      query.maxPrice !== undefined &&
      query.minPrice > query.maxPrice
    ) {
      throw new BadRequestException(
        'El precio mínimo no puede ser mayor al precio máximo',
      );
    }

    const qb = this.productsRepo
      .createQueryBuilder('p')
      .leftJoinAndSelect('p.category', 'c')
      .orderBy('p.id', 'ASC');

    if (query.includeInactive !== 'true') {
      qb.andWhere('p.active = :active', { active: true });
    }
    if (query.search?.trim()) {
      qb.andWhere(
        '(LOWER(p.name) LIKE LOWER(:search) OR LOWER(p.description) LIKE LOWER(:search))',
        { search: `%${query.search.trim()}%` },
      );
    }
    if (query.categoryId) {
      qb.andWhere('p.categoryId = :categoryId', {
        categoryId: query.categoryId,
      });
    }
    if (query.minPrice !== undefined) {
      qb.andWhere('p.price >= :minPrice', { minPrice: query.minPrice });
    }
    if (query.maxPrice !== undefined) {
      qb.andWhere('p.price <= :maxPrice', { maxPrice: query.maxPrice });
    }

    return qb.getMany();
  }

  async findOne(id: number) {
    const product = await this.productsRepo.findOne({ where: { id } });
    if (!product) {
      throw new NotFoundException(`Producto #${id} no encontrado`);
    }
    return product;
  }

  async create(dto: CreateProductDto) {
    const category = await this.categoriesRepo.findOne({
      where: { id: dto.categoryId },
    });
    if (!category) {
      throw new BadRequestException(
        `La categoría #${dto.categoryId} no existe`,
      );
    }

    const product = this.productsRepo.create({
      categoryId: dto.categoryId,
      name: dto.name.trim(),
      description: dto.description.trim(),
      price: dto.price,
      stock: dto.stock,
      imageUrl: dto.imageUrl?.trim() || '/images/product-default.svg',
      active: dto.active ?? true,
    });
    const saved = await this.productsRepo.save(product);
    return this.findOne(saved.id);
  }

  async update(id: number, dto: UpdateProductDto) {
    const product = await this.findOne(id);
    if (dto.categoryId !== undefined) {
      const category = await this.categoriesRepo.findOne({
        where: { id: dto.categoryId },
      });
      if (!category) {
        throw new BadRequestException(
          `La categoría #${dto.categoryId} no existe`,
        );
      }
      product.categoryId = dto.categoryId;
      product.category = category;
    }
    if (dto.name !== undefined) product.name = dto.name.trim();
    if (dto.description !== undefined) {
      product.description = dto.description.trim();
    }
    if (dto.price !== undefined) product.price = dto.price;
    if (dto.stock !== undefined) product.stock = dto.stock;
    if (dto.imageUrl !== undefined) {
      product.imageUrl = dto.imageUrl.trim() || '/images/product-default.svg';
    }
    if (dto.active !== undefined) product.active = dto.active;

    await this.productsRepo.save(product);
    return this.findOne(id);
  }

  async remove(id: number) {
    const product = await this.findOne(id);
    const usedInOrders = await this.orderItemsRepo.count({
      where: { productId: id },
    });
    if (usedInOrders > 0) {
      throw new ConflictException(
        'El producto tiene pedidos registrados; desactívalo en lugar de eliminarlo',
      );
    }
    await this.productsRepo.remove(product);
    return { deleted: true, id };
  }
}
