import {
  Component,
  inject,
  OnInit,
  ChangeDetectorRef,
  ChangeDetectionStrategy
} from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { OrderUserService } from '../../core/services/order-user.service';
import { Order } from '../../core/models/order.model';

@Component({
  standalone: true,
  selector: 'app-orders',
  imports: [CommonModule, RouterLink, DatePipe, CurrencyPipe],
  template: `
<section class="orders-shell">
  <section class="hero-card">
    <div class="hero-copy">
      <span class="eyebrow">Order history</span>
      <h1>Your orders</h1>
      <p>
        Track completed purchases, monitor fulfillment status and reopen the
        details of every order from one place.
      </p>
    </div>

    <div class="hero-summary" *ngIf="orders?.length">
      <div class="summary-tile">
        <span class="label">Total orders</span>
        <strong>{{ orders?.length }}</strong>
      </div>
      <div class="summary-tile">
        <span class="label">Paid orders</span>
        <strong>{{ paidCount }}</strong>
      </div>
      <div class="summary-tile">
        <span class="label">Lifetime spend</span>
        <strong>{{ totalSpent | currency:displayCurrency }}</strong>
      </div>
    </div>
  </section>

  <section class="state-card" *ngIf="loading">
    <span class="state-pill">Loading</span>
    <h2>Fetching your order history</h2>
    <p>We are syncing your latest purchases and fulfillment updates.</p>
  </section>

  <section class="state-card error" *ngIf="error">
    <span class="state-pill">Issue</span>
    <h2>We could not load your orders</h2>
    <p>{{ error }}</p>
  </section>

  <section class="state-card empty" *ngIf="!loading && !error && orders?.length === 0">
    <span class="state-pill">No orders yet</span>
    <h2>Your purchase history is empty</h2>
    <p>When you place your first order, tracking and invoices will show up here.</p>
    <a routerLink="/" class="shop-link">Browse catalog</a>
  </section>

  <section class="orders-grid" *ngIf="!loading && !error && orders && orders.length > 0">
    <article class="order-card" *ngFor="let o of orders">
      <div class="order-top">
        <div>
          <span class="meta-label">Order</span>
          <div class="order-number">{{ o.orderNumber }}</div>
        </div>

        <span class="status" [class]="statusClass(o.status)">
          {{ statusLabel(o.status) }}
        </span>
      </div>

      <div class="order-grid">
        <div class="metric">
          <span class="meta-label">Placed</span>
          <strong>{{ o.createdAt | date:'mediumDate' }}</strong>
        </div>

        <div class="metric">
          <span class="meta-label">Items</span>
          <strong>{{ itemCount(o) }}</strong>
        </div>

        <div class="metric">
          <span class="meta-label">Total</span>
          <strong>{{ o.total | currency:o.currency }}</strong>
        </div>
      </div>

      <div class="items-preview" *ngIf="o.items.length > 0">
        <div class="preview-row" *ngFor="let item of previewItems(o)">
          <span class="preview-title">{{ item.title }}</span>
          <span class="preview-meta">Qty {{ item.quantity }}</span>
        </div>
        <div class="more-items" *ngIf="o.items.length > 3">
          +{{ o.items.length - 3 }} more item{{ o.items.length - 3 === 1 ? '' : 's' }}
        </div>
      </div>

      <div class="order-actions">
        <a class="link-primary" [routerLink]="['/orders', o.id]">View details</a>
        <a class="link-secondary" routerLink="/">Buy again</a>
      </div>
    </article>
  </section>
</section>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  styles: [`
    .orders-shell {
      max-width: 1280px;
      margin: 0 auto;
      padding: 28px 20px 56px;
    }

    .hero-card,
    .state-card,
    .order-card {
      border: 1px solid var(--border, #d5d9d9);
      background: var(--surface, #fff);
      box-shadow: 0 10px 24px rgba(15, 17, 17, 0.08);
      border-radius: 24px;
    }

    .hero-card {
      display: grid;
      grid-template-columns: minmax(0, 1.4fr) minmax(320px, 0.9fr);
      gap: 24px;
      padding: 28px;
      margin-bottom: 24px;
      background:
        radial-gradient(circle at top right, rgba(255, 216, 20, 0.22), transparent 22%),
        linear-gradient(135deg, #fff7d1 0%, #ffffff 55%);
    }

    .eyebrow,
    .state-pill {
      display: inline-flex;
      align-items: center;
      min-height: 28px;
      width: fit-content;
      padding: 0 10px;
      border-radius: 999px;
      background: #131921;
      color: #fff;
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 0.05em;
      text-transform: uppercase;
    }

    .hero-copy h1 {
      margin: 16px 0 10px;
      font-size: clamp(2rem, 4vw, 3rem);
      line-height: 0.98;
      letter-spacing: -0.04em;
    }

    .hero-copy p {
      margin: 0;
      max-width: 58ch;
      color: #5f6b76;
      line-height: 1.65;
      font-size: 15px;
    }

    .hero-summary {
      display: grid;
      gap: 14px;
      align-content: center;
    }

    .summary-tile {
      display: grid;
      gap: 6px;
      padding: 18px;
      border-radius: 18px;
      background: rgba(19, 25, 33, 0.06);
      border: 1px solid rgba(19, 25, 33, 0.08);
    }

    .summary-tile strong {
      font-size: 28px;
      line-height: 1;
    }

    .label,
    .meta-label {
      font-size: 12px;
      color: #5f6b76;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      font-weight: 800;
    }

    .state-card {
      display: grid;
      gap: 10px;
      padding: 24px;
      margin-bottom: 22px;
    }

    .state-card h2,
    .state-card p {
      margin: 0;
    }

    .state-card p {
      color: #5f6b76;
      line-height: 1.6;
    }

    .state-card.error {
      background: #fff5f4;
      border-color: rgba(179, 38, 30, 0.18);
    }

    .state-card.empty {
      background:
        linear-gradient(135deg, #f8fbfb 0%, #ffffff 100%);
    }

    .shop-link,
    .link-primary,
    .link-secondary {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 44px;
      padding: 0 18px;
      border-radius: 999px;
      text-decoration: none;
      font-weight: 800;
      border: 1px solid transparent;
    }

    .shop-link,
    .link-primary {
      background: #ffd814;
      color: #111;
      border-color: #f0c14b;
    }

    .link-secondary {
      background: #fff;
      color: #111827;
      border-color: #c7d0d9;
    }

    .orders-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 18px;
    }

    .order-card {
      display: grid;
      gap: 18px;
      padding: 22px;
    }

    .order-top {
      display: flex;
      justify-content: space-between;
      align-items: start;
      gap: 16px;
    }

    .order-number {
      margin-top: 6px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 14px;
      font-weight: 700;
      color: #111827;
    }

    .status {
      display: inline-flex;
      align-items: center;
      min-height: 32px;
      padding: 0 12px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      white-space: nowrap;
    }

    .status.pending {
      background: #fef3c7;
      color: #92400e;
    }

    .status.paid {
      background: #dcfce7;
      color: #166534;
    }

    .status.shipped {
      background: #dbeafe;
      color: #1d4ed8;
    }

    .status.cancelled {
      background: #fee2e2;
      color: #991b1b;
    }

    .status.refunded {
      background: #e0e7ff;
      color: #4338ca;
    }

    .order-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 12px;
    }

    .metric {
      display: grid;
      gap: 4px;
      padding: 14px;
      border-radius: 16px;
      background: #f7f9fa;
      border: 1px solid #ebeff2;
    }

    .metric strong {
      font-size: 16px;
    }

    .items-preview {
      display: grid;
      gap: 10px;
      padding: 16px;
      border-radius: 18px;
      background: #fbfcfc;
      border: 1px solid #edf1f1;
    }

    .preview-row {
      display: flex;
      justify-content: space-between;
      gap: 12px;
    }

    .preview-title {
      font-weight: 700;
      color: #111827;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .preview-meta,
    .more-items {
      color: #5f6b76;
      font-size: 13px;
      font-weight: 600;
    }

    .order-actions {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }

    @media (max-width: 980px) {
      .hero-card,
      .orders-grid {
        grid-template-columns: 1fr;
      }
    }

    @media (max-width: 720px) {
      .orders-shell {
        padding-inline: 14px;
      }

      .hero-card,
      .order-card {
        padding: 20px;
      }

      .order-grid {
        grid-template-columns: 1fr;
      }
    }

    @media (max-width: 520px) {
      .order-top,
      .preview-row {
        display: grid;
      }

      .order-actions {
        display: grid;
      }
    }

    .link-primary:hover,
    .link-secondary:hover,
    .shop-link:hover {
      text-decoration: none;
      filter: brightness(0.98);
    }
  `],
})
export class OrdersComponent implements OnInit {

  private ordersService = inject(OrderUserService);
  private cdr = inject(ChangeDetectorRef);

  orders: Order[] | null = null;
  error: string | null = null;
  loading = true;
  totalSpent = 0;
  paidCount = 0;
  displayCurrency = 'USD';

  ngOnInit(): void {
    this.ordersService.getMyOrders().subscribe({
      next: (orders) => {
        this.orders = orders.map(o => ({
          ...o,
          subtotal: Number(o.subtotal),
          tax: Number(o.tax),
          discount: Number(o.discount),
          total: Number(o.total),
        }));
        this.totalSpent = this.orders.reduce((sum, order) => sum + Number(order.total), 0);
        this.paidCount = this.orders.filter((order) => order.status === 'PAID').length;
        this.displayCurrency = this.orders[0]?.currency || 'USD';
        this.loading = false;

        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'No se pudieron cargar las órdenes';
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  statusClass(status: Order['status']): string {
    return status.toLowerCase();
  }

  statusLabel(status: Order['status']): string {
    switch (status) {
      case 'PENDING':
        return 'Payment pending';
      case 'PAID':
        return 'Paid';
      case 'SHIPPED':
        return 'Shipped';
      case 'CANCELLED':
        return 'Cancelled';
      case 'REFUNDED':
        return 'Refunded';
      default:
        return status;
    }
  }

  itemCount(order: Order): number {
    return order.items.reduce((sum, item) => sum + item.quantity, 0);
  }

  previewItems(order: Order) {
    return order.items.slice(0, 3);
  }
}
