import { Component, inject, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize } from 'rxjs/operators';

import { OrderUserService } from '../../core/services/order-user.service';
import { OrderAdminService } from '../../core/services/order-admin.service';
import { Order } from '../../core/models/order.model';

@Component({
  standalone: true,
  selector: 'app-admin-order-detail',
  imports: [CommonModule, RouterLink, DatePipe, CurrencyPipe],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './admin-order-detail.html',
})
export class AdminOrderDetail implements OnInit {
  private route = inject(ActivatedRoute);

  // 👉 lectura (detalle) → mismo endpoint user/admin
  private orderUserService = inject(OrderUserService);

  // 👉 acciones admin (status)
  private orderAdminService = inject(OrderAdminService);

  order: Order | null = null;
  loading = true;
  error: string | null = null;

  /* =========================
     INIT
  ========================= */
  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');

    if (!id) {
      this.error = 'ID inválido';
      this.loading = false;
      return;
    }

    this.orderUserService
      .getMyOrderById(id) // ✅ /orders/:id (admin autorizado)
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: (order) => {
          this.order = {
            ...order,
            subtotal: Number(order.subtotal),
            tax: Number(order.tax),
            discount: Number(order.discount),
            total: Number(order.total),
            items: order.items.map(it => ({
              ...it,
              subtotal: Number(it.subtotal),
            })),
          };
        },
        error: () => {
          this.error = 'No se pudo cargar la orden';
        },
      });
  }

  /* =========================
     SHIPPING (DERIVADO)
  ========================= */
  get shippingAmount(): number {
    if (!this.order) return 0;

    const subtotal = Number(this.order.subtotal) || 0;
    const tax = Number(this.order.tax) || 0;
    const discount = Number(this.order.discount) || 0;
    const total = Number(this.order.total) || 0;

    return Number((total - subtotal - tax + discount).toFixed(2));
  }

  /* =========================
     ADMIN ACTIONS
  ========================= */
  changeStatus(status: Order['status']): void {
    if (!this.order || this.order.status === status) return;

    this.orderAdminService
      .updateOrderStatus(this.order.id, status)
      .subscribe({
        next: (updated) => {
          this.order!.status = updated.status;
        },
        error: () => {
          alert('No se pudo actualizar el estado');
        },
      });
  }

  downloadInvoice(): void {
    if (!this.order) return;
    this.orderAdminService.downloadInvoice(this.order.id);
  }
}
