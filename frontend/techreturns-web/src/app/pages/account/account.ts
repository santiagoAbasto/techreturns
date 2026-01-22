import { Component, inject } from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Observable, map } from 'rxjs';

import { AuthService } from '../../core/services/auth.service';
import { OrderUserService } from '../../core/services/order-user.service';
import { Order } from '../../core/models/order.model';

@Component({
  standalone: true,
  selector: 'app-account',
  imports: [
    CommonModule,
    DatePipe,
    CurrencyPipe,
    RouterLink,
  ],
  template: `
    <div class="account-page">

      <h1>My Account</h1>

      <!-- ================= PROFILE ================= -->
      <section class="card" *ngIf="user$ | async as user">
        <h2>Profile</h2>
        <p><strong>Email:</strong> {{ user.email }}</p>
      </section>

      <!-- ================= ORDERS ================= -->
      <section class="card">
        <h2>My Orders</h2>

        <ng-container *ngIf="orders$ | async as orders">
          <p *ngIf="orders.length === 0">
            You don't have any orders yet.
          </p>

          <table *ngIf="orders.length > 0" class="table">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Date</th>
                <th>Status</th>
                <th>Total</th>
              </tr>
            </thead>

            <tbody>
              <tr *ngFor="let o of orders">
                <td>
                  <a
                    [routerLink]="['/orders', o.id]"
                    class="order-link"
                  >
                    {{ o.orderNumber }}
                  </a>
                </td>
                <td>{{ o.createdAt | date:'mediumDate' }}</td>
                <td>{{ o.status }}</td>
                <td>{{ o.total | currency:o.currency }}</td>
              </tr>
            </tbody>
          </table>
        </ng-container>
      </section>

    </div>
  `,
  styles: [`
    .account-page {
      max-width: 1000px;
      margin: 0 auto;
      padding: 24px;
    }

    h1 {
      font-size: 28px;
      font-weight: 800;
      margin-bottom: 24px;
    }

    .card {
      background: #fff;
      border: 1px solid #e5e7eb;
      border-radius: 14px;
      padding: 16px;
      margin-bottom: 20px;
    }

    h2 {
      font-size: 18px;
      font-weight: 800;
      margin-bottom: 12px;
    }

    .table {
      width: 100%;
      border-collapse: collapse;
    }

    .table th,
    .table td {
      padding: 10px;
      border-bottom: 1px solid #e5e7eb;
      text-align: left;
    }

    .table th {
      font-size: 12px;
      color: #6b7280;
      background: #f9fafb;
    }

    .order-link {
      text-decoration: none;
      font-weight: 700;
      color: #111827;
    }

    .order-link:hover {
      text-decoration: underline;
    }
  `],
})
export class Account {
  private auth = inject(AuthService);
  private ordersService = inject(OrderUserService);

  // 🔐 Usuario autenticado
  user$ = this.auth.user$;

  // 📦 Órdenes del usuario (normalizadas)
  orders$: Observable<Order[]> = this.ordersService
    .getMyOrders()
    .pipe(
      map(orders =>
        (orders ?? []).map(o => ({
          ...o,
          subtotal: Number(o.subtotal),
          tax: Number(o.tax),
          discount: Number(o.discount),
          total: Number(o.total),
        })),
      ),
    );
}
