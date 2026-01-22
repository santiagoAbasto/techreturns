import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { Prisma } from '@prisma/client';

type FindAllParams = {
  q?: string;
  minPrice?: number;
  maxPrice?: number;
  page: number;
  limit: number;
};

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  /* =====================================================
   * CATÁLOGO PÚBLICO (Amazon-like)
   * ===================================================== */
  async findAll(params: FindAllParams) {
    const { q, minPrice, maxPrice, page, limit } = params;

    const where: Prisma.ProductWhereInput = {
      isActive: true,
      ...(q && {
        OR: [
          { title: { contains: q, mode: 'insensitive' } },
          { description: { contains: q, mode: 'insensitive' } },
          { sku: { contains: q, mode: 'insensitive' } },
        ],
      }),
      ...(minPrice || maxPrice
        ? {
            price: {
              ...(minPrice && { gte: new Prisma.Decimal(minPrice) }),
              ...(maxPrice && { lte: new Prisma.Decimal(maxPrice) }),
            },
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          title: true,
          description: true, // ✅ CLAVE PARA PASO 1
          price: true,
          stock: true,
          sku: true,
          imageUrl: true,
        },
      }),
      this.prisma.product.count({ where }),
    ]);

    return {
      items,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /* =====================================================
   * CREAR PRODUCTO (SOLO ADMIN)
   * ===================================================== */
  async create(dto: CreateProductDto) {
    return this.prisma.product.create({
      data: {
        title: dto.title,
        description: dto.description,
        price: new Prisma.Decimal(dto.price),
        stock: dto.stock,
        sku: dto.sku,
        imageUrl: dto.imageUrl,
        isActive: true,
      },
    });
  }
}
