import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Response } from 'express';

import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';

// Guards / Roles
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import type { AuthenticatedRequest } from '../auth/types/authenticated-request';

@Controller('orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  /* =====================================================
     CHECKOUT — CREATE ORDER
     POST /orders
  ===================================================== */
  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Req() req: AuthenticatedRequest, @Body() dto: CreateOrderDto) {
    return this.orders.create(req.user.id, dto);
  }

  /* =====================================================
     STRIPE CHECKOUT SESSION
     POST /orders/:id/checkout
     👉 CREA SESSION Y DEVUELVE { url }
  ===================================================== */
  @Post(':id/checkout')
  @UseGuards(JwtAuthGuard)
  createCheckoutSession(
    @Param('id') id: string,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.orders.createCheckoutSession(id, req.user.id, req.user.role);
  }

  /* =====================================================
     ADMIN (⚠️ ANTES DE :id)
  ===================================================== */

  // GET /orders/admin/all
  @Get('admin/all')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  getAllOrders() {
    return this.orders.getAllOrders();
  }

  // PATCH /orders/admin/:id/status
  @Patch('admin/:id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  updateOrderStatus(
    @Param('id') id: string,
    @Body() dto: UpdateOrderStatusDto,
  ) {
    return this.orders.updateOrderStatus(id, dto.status);
  }

  /* =====================================================
     ✅ PASO 1 — Resolver Order por session_id (⚠️ ANTES DE :id)
     GET /orders/by-session/:sessionId
  ===================================================== */
  @Get('by-session/:sessionId')
  @UseGuards(JwtAuthGuard)
  getByCheckoutSession(
    @Param('sessionId') sessionId: string,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.orders.getOrderByCheckoutSessionId(
      sessionId,
      req.user.id,
      req.user.role,
    );
  }

  /* =====================================================
     USER ORDERS
  ===================================================== */

  // GET /orders
  @Get()
  @UseGuards(JwtAuthGuard)
  getMyOrders(@Req() req: AuthenticatedRequest) {
    return this.orders.getMyOrders(req.user.id);
  }

  // GET /orders/:id/invoice
  @Get(':id/invoice')
  @UseGuards(JwtAuthGuard)
  downloadInvoice(
    @Param('id') id: string,
    @Req() req: AuthenticatedRequest,
    @Res() res: Response,
  ) {
    return this.orders.generateInvoicePdf(id, req.user.id, req.user.role, res);
  }

  // GET /orders/:id  (⚠️ SIEMPRE AL FINAL)
  @Get(':id')
  @UseGuards(JwtAuthGuard)
  getOrderById(@Param('id') id: string, @Req() req: AuthenticatedRequest) {
    return this.orders.getOrderById(id, req.user.id, req.user.role);
  }
}
