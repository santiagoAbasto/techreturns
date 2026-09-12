import {
  ChangeDetectorRef,
  Component,
  inject,
  Inject,
  NgZone,
  OnInit,
  PLATFORM_ID,
  ChangeDetectionStrategy
} from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe, isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';

import { OrderAdminService } from '../../core/services/order-admin.service';
import { Order } from '../../core/models/order.model';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule, RouterLink, DatePipe, CurrencyPipe],
  template: `
    <section class="admin-orders">
      <section class="hero-card">
        <div>
          <span class="section-label">Order operations</span>
          <h1>Review and update orders</h1>
          <p>
            Monitor payment state, fulfillment progress and refund activity from a
            single admin queue.
          </p>
        </div>

        <div class="hero-actions">
          <button class="btn-secondary" type="button" (click)="loadOrders()">Refresh</button>
        </div>
      </section>

      <section class="metrics-grid" *ngIf="!loading && !error">
        <article class="metric-card emphasis">
          <span class="label">Total orders</span>
          <strong>{{ orders.length }}</strong>
          <small>Across all statuses</small>
        </article>

        <article class="metric-card">
          <span class="label">Pending</span>
          <strong>{{ pendingCount }}</strong>
          <small>Need payment or manual follow-up</small>
        </article>

        <article class="metric-card success">
          <span class="label">Paid</span>
          <strong>{{ paidCount }}</strong>
          <small>Ready for fulfillment flow</small>
        </article>

        <article class="metric-card warning">
          <span class="label">Revenue</span>
          <strong>{{ paidRevenue | currency:displayCurrency }}</strong>
          <small>Captured from paid orders</small>
        </article>
      </section>

      <div class="state-card" *ngIf="loading">Loading orders...</div>
      <div class="state-card error" *ngIf="error">{{ error }}</div>

      <section class="state-card" *ngIf="!loading && !error && orders.length === 0">
        <strong>No orders registered yet.</strong>
        <span>Paid checkout sessions will start appearing here once customers purchase.</span>
      </section>

      <section class="orders-table-card" *ngIf="!loading && !error && orders.length > 0">
        <div class="table-head">
          <div>
            <span class="section-label">Queue</span>
            <h2>Admin order list</h2>
          </div>
        </div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Order</th>
                <th>Placed</th>
                <th>Total</th>
                <th>Status</th>
                <th>Update</th>
              </tr>
            </thead>

            <tbody>
              <tr *ngFor="let order of orders">
                <td>
                  <a [routerLink]="['/admin/orders', order.id]">
                    <strong>{{ order.orderNumber }}</strong>
                    <span>{{ itemCount(order) }} items</span>
                  </a>
                </td>
                <td>{{ order.createdAt | date:'mediumDate' }}</td>
                <td>{{ order.total | currency:order.currency }}</td>
                <td>
                  <span class="status" [class]="order.status.toLowerCase()">
                    {{ order.status }}
                  </span>
                </td>
                <td>
                  <select
                    [value]="order.status"
                    (change)="changeStatus(order, $any($event.target).value)"
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="PAID">PAID</option>
                    <option value="SHIPPED">SHIPPED</option>
                    <option value="CANCELLED">CANCELLED</option>
                    <option value="REFUNDED">REFUNDED</option>
                  </select>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  styles: [`
    .admin-orders {
      display: grid;
      gap: 20px;
    }

    .hero-card,
    .metric-card,
    .orders-table-card,
    .state-card {
      background: #ffffff;
      border: 1px solid #dde5ea;
      border-radius: 20px;
      box-shadow: 0 10px 28px rgba(15, 23, 42, 0.08);
    }

    .hero-card {
      display: flex;
      justify-content: space-between;
      gap: 18px;
      align-items: end;
      padding: 24px;
    }

    .section-label,
    .label {
      display: inline-flex;
      font-size: 12px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #546170;
    }

    .hero-card h1 {
      margin: 10px 0 8px;
      font-size: 34px;
      line-height: 1;
      letter-spacing: -0.04em;
      color: #111827;
    }

    .hero-card p {
      margin: 0;
      max-width: 58ch;
      color: #5b6470;
      line-height: 1.6;
    }

    .btn-secondary {
      min-height: 44px;
      padding: 0 16px;
      border-radius: 999px;
      font-weight: 800;
      cursor: pointer;
      border: 1px solid #cfd8df;
      background: #fff;
      color: #111827;
    }

    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 16px;
    }

    .metric-card {
      padding: 20px;
      display: grid;
      gap: 10px;
    }

    .metric-card strong {
      font-size: 34px;
      line-height: 1;
      letter-spacing: -0.04em;
    }

    .metric-card small {
      color: #5b6470;
    }

    .metric-card.emphasis {
      background: linear-gradient(135deg, #131921 0%, #232f3e 100%);
      color: #fff;
    }

    .metric-card.emphasis .label,
    .metric-card.emphasis small {
      color: #d7e2ea;
    }

    .metric-card.success {
      background: linear-gradient(135deg, #edf8f4 0%, #ffffff 100%);
    }

    .metric-card.warning {
      background: linear-gradient(135deg, #fff8e1 0%, #ffffff 100%);
    }

    .state-card {
      padding: 20px;
      display: grid;
      gap: 8px;
      color: #5b6470;
    }

    .state-card.error {
      color: #b12704;
    }

    .orders-table-card {
      padding: 20px;
    }

    .table-head h2 {
      margin: 8px 0 0;
      font-size: 24px;
      line-height: 1.1;
    }

    .table-wrap {
      overflow: auto;
      margin-top: 16px;
    }

    table {
      width: 100%;
      border-collapse: collapse;
    }

    th,
    td {
      border-bottom: 1px solid #edf1f3;
      padding: 14px 0;
      text-align: left;
      vertical-align: middle;
    }

    td a {
      text-decoration: none;
      color: #111827;
    }

    td a strong {
      display: block;
    }

    td a span {
      color: #5b6470;
    }

    .status {
      display: inline-flex;
      align-items: center;
      min-height: 30px;
      padding: 0 10px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 800;
    }

    .status.pending {
      background: #fff2cf;
      color: #8a5a00;
    }

    .status.paid {
      background: #dcfce7;
      color: #166534;
    }

    .status.shipped {
      background: #dbeafe;
      color: #1d4ed8;
    }

    .status.cancelled,
    .status.refunded {
      background: #fee2e2;
      color: #991b1b;
    }

    select {
      min-height: 40px;
      border-radius: 12px;
      border: 1px solid #cfd8df;
      padding: 0 12px;
      font-weight: 700;
      background: #fff;
      color: #111827;
    }

    @media (max-width: 1100px) {
      .metrics-grid {
        grid-template-columns: 1fr 1fr;
      }
    }

    @media (max-width: 860px) {
      .hero-card {
        flex-direction: column;
        align-items: start;
      }

      .metrics-grid {
        grid-template-columns: 1fr;
      }
    }

    @media (max-width: 640px) {
      .hero-card,
      .metric-card,
      .orders-table-card {
        padding: 16px;
      }
    }
  `],
})
export class AdminOrders implements OnInit {
  private ordersService = inject(OrderAdminService);
  private zone = inject(NgZone);
  private cdr = inject(ChangeDetectorRef);

  orders: Order[] = [];
  loading = true;
  error: string | null = null;
  private hasRequested = false;

  constructor(@Inject(PLATFORM_ID) private platformId: object) {
    if (isPlatformBrowser(this.platformId)) {
      queueMicrotask(() => {
        if (!this.hasRequested) {
          this.loadOrders();
        }
      });
    }
  }

  get pendingCount(): number {
    return this.orders.filter((order) => order.status === 'PENDING').length;
  }

  get paidCount(): number {
    return this.orders.filter((order) => order.status === 'PAID').length;
  }

  get paidRevenue(): number {
    return this.orders
      .filter((order) => order.status === 'PAID')
      .reduce((sum, order) => sum + Number(order.total), 0);
  }

  get displayCurrency(): string {
    return this.orders[0]?.currency || 'USD';
  }

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    if (!this.hasRequested) {
      this.loadOrders();
    }
  }

  async loadOrders(): Promise<void> {
    this.hasRequested = true;
    this.loading = true;
    this.error = null;

    const token = localStorage.getItem('access_token');
    if (!token) {
      this.error = 'Admin session not available.';
      this.loading = false;
      return;
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 5000);

    try {
      const response = await fetch(`${environment.apiUrl}/orders/admin/all`, {
        signal: controller.signal,
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed admin orders request');
      }

      const orders = await response.json() as Order[];

      this.zone.run(() => {
        this.orders = (orders ?? []).map(o => ({
          ...o,
          subtotal: Number(o.subtotal),
          tax: Number(o.tax),
          discount: Number(o.discount),
          total: Number(o.total),
        }));
        this.loading = false;
        this.cdr.detectChanges();
      });
    } catch (err) {
      console.error(err);
      this.zone.run(() => {
        this.error = 'Could not load orders.';
        this.loading = false;
        this.cdr.detectChanges();
      });
    } finally {
      window.clearTimeout(timeoutId);
    }
  }

  changeStatus(order: Order, status: Order['status']): void {
    if (order.status === status) return;

    this.ordersService.updateOrderStatus(order.id, status).subscribe({
      next: (updated) => {
        order.status = updated.status;
      },
      error: (err) => {
        console.error(err);
        this.error = 'Could not update order status.';
      },
    });
  }

  itemCount(order: Order): number {
    return order.items.reduce((sum, item) => sum + item.quantity, 0);
  }
}
