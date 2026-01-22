import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { OrderAdminService } from '../../core/services/order-admin.service';
import { Order } from '../../core/models/order.model';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule, RouterLink, DatePipe],
  templateUrl: './admin-orders.html',
  styleUrl: './admin-orders.scss',
})
export class AdminOrders implements OnInit {
  private ordersService = inject(OrderAdminService);

  orders: Order[] = [];
  loading = true;
  error: string | null = null;

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.loading = true;
    this.error = null;

    this.ordersService.getAllOrders().subscribe({
      next: (orders) => {
        this.orders = (orders ?? []).map(o => ({
          ...o,
          subtotal: Number(o.subtotal),
          tax: Number(o.tax),
          discount: Number(o.discount),
          total: Number(o.total),
        }));
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.error = 'Error al cargar las órdenes';
        this.loading = false;
      },
    });
  }

  changeStatus(order: Order, status: Order['status']): void {
    if (order.status === status) return;

    this.ordersService.updateOrderStatus(order.id, status).subscribe({
      next: (updated) => {
        order.status = updated.status;
      },
      error: (err) => {
        console.error(err);
        alert('No se pudo actualizar el estado');
      },
    });
  }
}
