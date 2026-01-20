import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateOrderDto) {
    if (!dto?.items?.length) {
      throw new BadRequestException('El carrito está vacío');
    }

    // 1) Normalizar: agrupar cantidades por productId (por si vienen repetidos)
    const qtyByProduct = new Map<string, number>();
    for (const it of dto.items) {
      const prev = qtyByProduct.get(it.productId) ?? 0;
      qtyByProduct.set(it.productId, prev + Number(it.quantity || 0));
    }

    const productIds = Array.from(qtyByProduct.keys());

    // 2) Traer productos reales desde DB
    const products = await this.prisma.product.findMany({
      where: { id: { in: productIds }, isActive: true },
      select: {
        id: true,
        title: true,
        price: true,
        stock: true,
        isActive: true,
      },
    });

    // 3) Validar que existan todos
    if (products.length !== productIds.length) {
      const found = new Set(products.map((p) => p.id));
      const missing = productIds.filter((id) => !found.has(id));
      throw new NotFoundException(
        `Producto(s) no encontrado(s): ${missing.join(', ')}`,
      );
    }

    // 4) Validar stock
    const outOfStock: string[] = [];
    for (const p of products) {
      const need = qtyByProduct.get(p.id) ?? 0;
      if (need <= 0) outOfStock.push(p.title);
      if (p.stock < need) outOfStock.push(`${p.title} (stock ${p.stock})`);
    }
    if (outOfStock.length) {
      throw new BadRequestException(
        `Stock insuficiente: ${outOfStock.join(' | ')}`,
      );
    }

    // 5) Construir items definitivos (precio/título reales)
    const itemsData = products.map((p) => {
      const quantity = qtyByProduct.get(p.id)!;
      const price = Number(p.price); // Decimal -> number para cálculo
      const subtotal = price * quantity;

      return {
        productId: p.id,
        title: p.title,
        price: p.price, // guardar como Decimal (tal cual prisma)
        quantity,
        subtotal: subtotal.toFixed(2),
      };
    });

    // 6) Totales (por ahora tax/discount en 0; luego lo mejoramos)
    const subtotalNumber = itemsData.reduce(
      (acc, it) => acc + Number(it.subtotal),
      0,
    );
    const taxNumber = 0;
    const discountNumber = 0;
    const totalNumber = subtotalNumber + taxNumber - discountNumber;

    const orderNumber = `TR-${new Date().getFullYear()}-${Date.now()}`;

    // 7) Transacción: crear orden + items + descontar stock (atómico)
    return this.prisma.$transaction(async (tx) => {
      // 7.1 Crear orden con items
      const order = await tx.order.create({
        data: {
          orderNumber,
          userId,
          status: 'PENDING',
          subtotal: subtotalNumber.toFixed(2),
          tax: taxNumber.toFixed(2),
          discount: discountNumber.toFixed(2),
          total: totalNumber.toFixed(2),
          items: {
            create: itemsData.map((it) => ({
              productId: it.productId,
              title: it.title,
              price: it.price,
              quantity: it.quantity,
              subtotal: it.subtotal,
            })),
          },
        },
        include: { items: true },
      });

      // 7.2 Descontar stock por cada producto
      for (const p of products) {
        const dec = qtyByProduct.get(p.id)!;
        await tx.product.update({
          where: { id: p.id },
          data: { stock: { decrement: dec } },
        });
      }

      return order;
    });
  }
}
