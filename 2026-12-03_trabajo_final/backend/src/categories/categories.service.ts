import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from '../entities/category.entity';
import { Product } from '../entities/product.entity';
import { CreateCategoryDto, UpdateCategoryDto } from './dto/category.dto';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoriesRepo: Repository<Category>,
    @InjectRepository(Product)
    private readonly productsRepo: Repository<Product>,
  ) {}

  findAll() {
    return this.categoriesRepo.find({ order: { id: 'ASC' } });
  }

  async findOne(id: number) {
    const category = await this.categoriesRepo.findOne({ where: { id } });
    if (!category) {
      throw new NotFoundException(`Categoría #${id} no encontrada`);
    }
    return category;
  }

  async create(dto: CreateCategoryDto) {
    const name = dto.name.trim();
    const exists = await this.categoriesRepo
      .createQueryBuilder('c')
      .where('LOWER(c.name) = LOWER(:name)', { name })
      .getOne();
    if (exists) {
      throw new ConflictException(`La categoría "${name}" ya existe`);
    }
    const category = this.categoriesRepo.create({
      name,
      description: dto.description?.trim() || null,
    });
    return this.categoriesRepo.save(category);
  }

  async update(id: number, dto: UpdateCategoryDto) {
    const category = await this.findOne(id);
    if (dto.name !== undefined) {
      const name = dto.name.trim();
      const duplicate = await this.categoriesRepo
        .createQueryBuilder('c')
        .where('LOWER(c.name) = LOWER(:name) AND c.id != :id', { name, id })
        .getOne();
      if (duplicate) {
        throw new ConflictException(`La categoría "${name}" ya existe`);
      }
      category.name = name;
    }
    if (dto.description !== undefined) {
      category.description = dto.description?.trim() || null;
    }
    return this.categoriesRepo.save(category);
  }

  async remove(id: number) {
    const category = await this.findOne(id);
    const productsCount = await this.productsRepo.count({
      where: { categoryId: id },
    });
    if (productsCount > 0) {
      throw new ConflictException(
        'No se puede eliminar la categoría porque tiene productos asociados',
      );
    }
    await this.categoriesRepo.remove(category);
    return { deleted: true, id };
  }
}
