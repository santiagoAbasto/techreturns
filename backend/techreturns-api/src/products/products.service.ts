import { Injectable, NotFoundException } from '@nestjs/common';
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
   * CATÁLOGO PÚBLICO (solo activos)
   * ===================================================== */
  async findAllPublic(params: FindAllParams) {
    return this.findAllBase(params, false);
  }

  /* =====================================================
   * ADMIN — TODOS (activos e inactivos)
   * ===================================================== */
  async findAllAdmin(params: FindAllParams) {
    return this.findAllBase(params, true);
  }

  /* =====================================================
   * LÓGICA COMPARTIDA
   * ===================================================== */
  private async findAllBase(params: FindAllParams, isAdmin: boolean) {
    const { q, minPrice, maxPrice, page, limit } = params;

    const where: Prisma.ProductWhereInput = {
      ...(isAdmin ? {} : { isActive: true }),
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
        include: {
          images: { orderBy: { createdAt: 'asc' } },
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
        pages: Math.ceil(total / limit),
      },
    };
  }

  /* =====================================================
   * CREAR PRODUCTO (ADMIN)
   * ===================================================== */
  async create(dto: CreateProductDto) {
    return this.prisma.product.create({
      data: {
        title: dto.title,
        description: dto.description,
        price: new Prisma.Decimal(dto.price),
        stock: dto.stock,
        sku: dto.sku,
        isActive: dto.isActive ?? true,
      },
    });
  }

  async update(id: string, dto: CreateProductDto) {
    const product = await this.prisma.product.findUnique({ where: { id } });

    if (!product) {
      throw new NotFoundException('Producto no encontrado');
    }

    return this.prisma.product.update({
      where: { id },
      data: {
        title: dto.title,
        description: dto.description,
        price: new Prisma.Decimal(dto.price),
        stock: dto.stock,
        sku: dto.sku,
        isActive: dto.isActive ?? product.isActive,
      },
    });
  }

  /* =====================================================
   * TOGGLE ACTIVO / INACTIVO
   * ===================================================== */
  async toggleActive(id: string) {
    const product = await this.prisma.product.findUnique({ where: { id } });

    if (!product) {
      throw new NotFoundException('Producto no encontrado');
    }

    return this.prisma.product.update({
      where: { id },
      data: { isActive: !product.isActive },
    });
  }

  /* =====================================================
   * DETALLE
   * ===================================================== */
  async findOne(id: string) {
    return this.prisma.product.findUnique({
      where: { id },
      include: {
        images: { orderBy: { createdAt: 'asc' } },
        features: true,
      },
    });
  }

  /* =====================================================
   * IMÁGENES
   * ===================================================== */
  async addImage(productId: string, filename: string) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      include: { images: true },
    });

    if (!product) {
      throw new NotFoundException('Producto no encontrado');
    }

    const isFirst = product.images.length === 0;

    return this.prisma.productImage.create({
      data: {
        productId,
        url: `/uploads/products/${filename}`,
        isMain: isFirst,
      },
    });
  }
}
