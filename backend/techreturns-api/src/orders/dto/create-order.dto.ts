import {
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
  IsNumber,
} from 'class-validator';
import { Type } from 'class-transformer';

/* =========================
   ITEMS
========================= */
class CreateOrderItemDto {
  @IsString()
  productId: string;

  @IsInt()
  @Min(1)
  quantity: number;
}

/* =========================
   ADDRESS
========================= */
class CreateOrderAddressDto {
  @IsString()
  fullName: string;

  @IsString()
  phone: string;

  @IsString()
  street: string;

  @IsOptional()
  @IsString()
  extra?: string;

  @IsString()
  city: string;

  @IsString()
  state: string;

  @IsString()
  zip: string;

  @IsString()
  country: string;
}

/* =========================
   MAIN DTO
========================= */
export class CreateOrderDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items: CreateOrderItemDto[];

  @ValidateNested()
  @Type(() => CreateOrderAddressDto)
  address: CreateOrderAddressDto;

  @IsOptional()
  @IsString()
  couponCode?: string;
}
