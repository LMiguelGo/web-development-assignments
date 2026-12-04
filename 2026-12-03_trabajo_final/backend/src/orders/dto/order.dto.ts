import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { OrderStatus } from '../../entities/order.entity';

export class CreateOrderItemDto {
  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  productId: number;

  @ApiProperty({ example: 2 })
  @Type(() => Number)
  @IsInt()
  @Min(1, { message: 'La cantidad mínima por producto es 1' })
  quantity: number;
}

export class CreateOrderDto {
  @ApiProperty({ type: [CreateOrderItemDto] })
  @IsArray()
  @ArrayMinSize(1, { message: 'El pedido debe tener al menos un producto' })
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items: CreateOrderItemDto[];

  @ApiProperty({ example: 'Laura Gómez' })
  @IsString()
  @IsNotEmpty({ message: 'El nombre de quien recibe es obligatorio' })
  @MaxLength(120)
  shippingName: string;

  @ApiProperty({ example: 'Calle 45 # 12-30, Apto 402' })
  @IsString()
  @IsNotEmpty({ message: 'La dirección de entrega es obligatoria' })
  @MaxLength(255)
  shippingAddress: string;

  @ApiProperty({ example: '3001234567' })
  @IsString()
  @IsNotEmpty({ message: 'El teléfono de contacto es obligatorio' })
  @MaxLength(40)
  shippingPhone: string;

  @ApiPropertyOptional({ example: 'Entregar en portería' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  notes?: string;
}

export class UpdateOrderStatusDto {
  @ApiProperty({ enum: ['pending', 'confirmed', 'shipped', 'cancelled'] })
  @IsIn(['pending', 'confirmed', 'shipped', 'cancelled'], {
    message: 'Estado de pedido inválido',
  })
  status: OrderStatus;
}
