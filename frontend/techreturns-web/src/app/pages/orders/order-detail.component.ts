import {
  Component,
  inject,
  OnInit,
  ChangeDetectorRef,
  ChangeDetectionStrategy
} from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { OrderUserService } from '../../core/services/order-user.service';
import { Order } from '../../core/models/order.model';

@Component({
  standalone: true,
  selector: 'app-order-detail',
  imports: [CommonModule, RouterLink, DatePipe, CurrencyPipe],
  template: `
<section class="order-shell">
  <a routerLink="/orders" class="back-link">← Back to orders</a>

  <section class="state-card" *ngIf="error">
    <span class="state-pill issue">Issue</span>
    <h1>We could not load this order</h1>
    <p>{{ error }}</p>
    <div class="actions">
      <a routerLink="/orders" class="btn btn-primary">Open my orders</a>
      <a routerLink="/" class="btn btn-secondary">Browse catalog</a>
    </div>
  </section>

  <section class="state-card loading" *ngIf="!order && !error">
    <span class="state-pill">Loading</span>
    <h1>Loading order details</h1>
    <p>We are syncing your payment, fulfillment and shipping details.</p>
  </section>

  <ng-container *ngIf="order as o">
    <section class="hero-card">
      <div class="hero-copy">
        <span class="eyebrow">Order detail</span>
        <h1>{{ o.orderNumber }}</h1>
        <p>
          Review what you purchased, where it is being shipped and the payment
          snapshot saved at checkout.
        </p>
      </div>

      <div class="hero-meta">
        <span class="status-pill" [class]="statusClass(o.status)">
          {{ statusLabel(o.status) }}
        </span>
        <div class="meta-block">
          <span class="meta-label">Placed</span>
          <strong>{{ o.createdAt | date:'medium' }}</strong>
        </div>
        <div class="meta-block" *ngIf="o.paidAt">
          <span class="meta-label">Paid</span>
          <strong>{{ o.paidAt | date:'mediumDate' }}</strong>
        </div>
      </div>
    </section>

    <section class="metrics-grid">
      <article class="metric-card metric-dark">
        <span class="meta-label">Order total</span>
        <strong>{{ o.total | currency:o.currency }}</strong>
        <p>Final amount captured for this order.</p>
      </article>

      <article class="metric-card">
        <span class="meta-label">Items</span>
        <strong>{{ itemCount(o) }}</strong>
        <p>{{ o.items.length }} line item{{ o.items.length === 1 ? '' : 's' }} in this shipment.</p>
      </article>

      <article class="metric-card">
        <span class="meta-label">Shipping</span>
        <strong>{{ shippingCost | currency:o.currency }}</strong>
        <p>Calculated at checkout based on delivery details.</p>
      </article>
    </section>

    <section class="content-grid">
      <article class="surface-card">
        <div class="section-head">
          <div>
            <span class="meta-label">Items in this order</span>
            <h2>Purchase summary</h2>
          </div>
          <a routerLink="/" class="text-link">Buy again</a>
        </div>

        <div class="item-list">
          <article class="item-row" *ngFor="let it of o.items">
            <div class="item-badge">{{ it.quantity }}x</div>
            <div class="item-copy">
              <h3>{{ it.title }}</h3>
              <p>Unit price {{ itemUnitPrice(it) | currency:o.currency }}</p>
            </div>
            <div class="item-total">
              {{ it.subtotal | currency:o.currency }}
            </div>
          </article>
        </div>
      </article>

      <aside class="side-stack">
        <article class="surface-card">
          <div class="section-head compact">
            <div>
              <span class="meta-label">Payment snapshot</span>
              <h2>Charges</h2>
            </div>
          </div>

          <div class="summary-list">
            <div class="summary-row">
              <span>Subtotal</span>
              <strong>{{ o.subtotal | currency:o.currency }}</strong>
            </div>
            <div class="summary-row">
              <span>Taxes</span>
              <strong>{{ o.tax | currency:o.currency }}</strong>
            </div>
            <div class="summary-row" *ngIf="toNumber(o.discount) > 0">
              <span>Discount</span>
              <strong>-{{ o.discount | currency:o.currency }}</strong>
            </div>
            <div class="summary-row">
              <span>Shipping</span>
              <strong>{{ shippingCost | currency:o.currency }}</strong>
            </div>
            <div class="summary-row total">
              <span>Total</span>
              <strong>{{ o.total | currency:o.currency }}</strong>
            </div>
          </div>

          <button
            *ngIf="canDownloadInvoice(o.status)"
            class="btn btn-primary full"
            (click)="downloadInvoice()"
          >
            Download invoice
          </button>
        </article>

        <article class="surface-card" *ngIf="o.shippingAddress">
          <div class="section-head compact">
            <div>
              <span class="meta-label">Delivery details</span>
              <h2>Shipping address</h2>
            </div>
          </div>

          <div class="address-block">
            <strong>{{ o.shippingAddress.fullName }}</strong>
            <p>{{ o.shippingAddress.street }}</p>
            <p *ngIf="o.shippingAddress.extra">{{ o.shippingAddress.extra }}</p>
            <p>{{ o.shippingAddress.city }}, {{ o.shippingAddress.state }} {{ o.shippingAddress.zip }}</p>
            <p>{{ o.shippingAddress.country }}</p>
            <p>{{ o.shippingAddress.phone }}</p>
          </div>
        </article>

        <article class="surface-card reassurance-card">
          <span class="meta-label">Need help?</span>
          <h2>Post-purchase support</h2>
          <p>
            If your shipment status looks delayed or you need paperwork, come
            back to this page anytime from your account.
          </p>
          <div class="actions stacked">
            <a routerLink="/orders" class="btn btn-secondary">Back to order history</a>
            <a routerLink="/" class="btn btn-secondary">Continue shopping</a>
          </div>
        </article>
      </aside>
    </section>
  </ng-container>
</section>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  styles: [`
    .order-shell {
      max-width: 1280px;
      margin: 0 auto;
      padding: 28px 20px 56px;
    }

    .back-link {
      display: inline-block;
      margin-bottom: 18px;
      color: #374151;
      text-decoration: none;
      font-weight: 700;
    }

    .hero-card,
    .surface-card,
    .state-card,
    .metric-card {
      border: 1px solid #d5d9d9;
      background: #fff;
      box-shadow: 0 10px 24px rgba(15, 17, 17, 0.08);
      border-radius: 24px;
    }

    .hero-card {
      display: grid;
      grid-template-columns: minmax(0, 1.4fr) minmax(280px, 0.8fr);
      gap: 22px;
      padding: 28px;
      margin-bottom: 22px;
      background:
        radial-gradient(circle at top right, rgba(255, 216, 20, 0.24), transparent 22%),
        linear-gradient(135deg, #fff7d1 0%, #ffffff 58%);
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
      font-size: 11px;
      font-weight: 700;
      letter-spacing: .05em;
      text-transform: uppercase;
    }

    .state-pill.issue {
      background: #991b1b;
    }

    .hero-copy h1,
    .state-card h1 {
      margin: 14px 0 10px;
      font-size: clamp(1.9rem, 3.6vw, 2.85rem);
      line-height: 1.02;
      letter-spacing: -.04em;
      font-weight: 700;
    }

    .hero-copy p,
    .state-card p,
    .reassurance-card p,
    .metric-card p,
    .item-copy p,
    .address-block p {
      margin: 0;
      color: #5f6b76;
      line-height: 1.65;
    }

    .hero-meta {
      display: grid;
      gap: 14px;
      align-content: start;
    }

    .status-pill {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 38px;
      width: fit-content;
      padding: 0 16px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: .06em;
    }

    .status-pill.pending {
      background: #fef3c7;
      color: #92400e;
    }

    .status-pill.paid {
      background: #dcfce7;
      color: #166534;
    }

    .status-pill.shipped {
      background: #dbeafe;
      color: #1d4ed8;
    }

    .status-pill.cancelled {
      background: #fee2e2;
      color: #991b1b;
    }

    .status-pill.refunded {
      background: #e0e7ff;
      color: #4338ca;
    }

    .meta-block {
      display: grid;
      gap: 6px;
      padding: 16px;
      border-radius: 18px;
      background: rgba(19, 25, 33, 0.06);
      border: 1px solid rgba(19, 25, 33, 0.08);
    }

    .meta-block strong,
    .metric-card strong {
      font-size: 21px;
      line-height: 1.08;
      font-weight: 700;
    }

    .meta-label {
      font-size: 11px;
      color: #5f6b76;
      text-transform: uppercase;
      letter-spacing: .05em;
      font-weight: 700;
    }

    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 16px;
      margin-bottom: 22px;
    }

    .metric-card {
      display: grid;
      gap: 8px;
      padding: 22px;
    }

    .metric-dark {
      background: #1f2937;
      border-color: #1f2937;
      color: #fff;
    }

    .metric-dark .meta-label,
    .metric-dark p {
      color: rgba(255, 255, 255, 0.76);
    }

    .content-grid {
      display: grid;
      grid-template-columns: minmax(0, 1.3fr) minmax(320px, 0.9fr);
      gap: 18px;
      align-items: start;
    }

    .surface-card {
      padding: 24px;
    }

    .side-stack {
      display: grid;
      gap: 18px;
    }

    .section-head {
      display: flex;
      justify-content: space-between;
      align-items: start;
      gap: 16px;
      margin-bottom: 18px;
    }

    .section-head.compact {
      margin-bottom: 16px;
    }

    .section-head h2,
    .reassurance-card h2 {
      margin: 6px 0 0;
      font-size: 22px;
      line-height: 1.1;
      letter-spacing: -.03em;
      font-weight: 700;
    }

    .text-link {
      color: #0f6cbd;
      text-decoration: none;
      font-weight: 700;
    }

    .item-list {
      display: grid;
      gap: 14px;
    }

    .item-row {
      display: grid;
      grid-template-columns: 56px minmax(0, 1fr) auto;
      gap: 14px;
      align-items: center;
      padding: 16px;
      border: 1px solid #edf1f1;
      border-radius: 18px;
      background: #fbfcfc;
    }

    .item-badge {
      display: grid;
      place-items: center;
      width: 56px;
      height: 56px;
      border-radius: 18px;
      background: #fff7d1;
      color: #111827;
      font-weight: 800;
    }

    .item-copy h3 {
      margin: 0 0 4px;
      font-size: 16px;
      font-weight: 700;
    }

    .item-total {
      font-size: 16px;
      font-weight: 700;
      white-space: nowrap;
    }

    .summary-list {
      display: grid;
      gap: 10px;
    }

    .summary-row {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 0;
      border-bottom: 1px solid #edf1f1;
      color: #374151;
    }

    .summary-row.total {
      padding-top: 14px;
      border-bottom: 0;
      color: #111827;
      font-size: 16px;
    }

    .address-block {
      display: grid;
      gap: 4px;
    }

    .address-block strong {
      font-size: 16px;
      color: #111827;
      font-weight: 700;
    }

    .reassurance-card {
      background: linear-gradient(180deg, #f8fbfb 0%, #ffffff 100%);
    }

    .actions {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
      margin-top: 18px;
    }

    .actions.stacked {
      margin-top: 16px;
    }

    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 46px;
      padding: 0 18px;
      border-radius: 999px;
      text-decoration: none;
      font-weight: 700;
      border: 1px solid transparent;
      cursor: pointer;
    }

    .btn-primary {
      background: #ffd814;
      color: #111;
      border-color: #f0c14b;
    }

    .btn-secondary {
      background: #fff;
      color: #111827;
      border-color: #c7d0d9;
    }

    .btn.full {
      width: 100%;
      margin-top: 18px;
    }

    .state-card {
      display: grid;
      gap: 10px;
      padding: 24px;
    }

    .state-card.loading {
      background: linear-gradient(135deg, #f8fbfb 0%, #ffffff 100%);
    }

    @media (max-width: 980px) {
      .hero-card,
      .content-grid,
      .metrics-grid {
        grid-template-columns: 1fr;
      }
    }

    @media (max-width: 640px) {
      .order-shell {
        padding-inline: 14px;
      }

      .hero-card,
      .surface-card,
      .metric-card,
      .state-card {
        border-radius: 20px;
      }

      .item-row {
        grid-template-columns: 48px 1fr;
      }

      .item-total {
        grid-column: 2;
      }
    }
  `],
})
export class OrderDetailComponent implements OnInit {

  private route = inject(ActivatedRoute);
  private ordersService = inject(OrderUserService);
  private cdr = inject(ChangeDetectorRef);

  order: Order | null = null;
  error: string | null = null;

  shippingCost = 0;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');

    if (!id) {
      this.error = 'ID inválido';
      this.cdr.detectChanges();
      return;
    }

    this.ordersService.getMyOrderById(id).subscribe({
      next: (order) => {

        const subtotal = Number(order.subtotal);
        const tax = Number(order.tax);
        const discount = Number(order.discount);
        const total = Number(order.total);

        this.shippingCost = total - subtotal - tax + discount;

        this.order = {
          ...order,
          subtotal,
          tax,
          discount,
          total,
          items: order.items.map(it => ({
            ...it,
            subtotal: Number(it.subtotal),
          })),
        };

        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'We could not fetch the latest order snapshot. Please try again in a moment.';
        this.cdr.detectChanges();
      },
    });
  }

  toNumber(value: number | string | undefined | null): number {
    return typeof value === 'number' ? value : Number(value || 0);
  }

  itemCount(order: Order): number {
    return order.items.reduce((total, item) => total + Number(item.quantity || 0), 0);
  }

  itemUnitPrice(item: Order['items'][number]): number {
    if (typeof item.unitPrice === 'number') return item.unitPrice;
    const quantity = Number(item.quantity || 1);
    return quantity > 0 ? Number(item.subtotal) / quantity : Number(item.subtotal);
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

  statusClass(status: Order['status']): string {
    return status.toLowerCase();
  }

  canDownloadInvoice(status: Order['status']): boolean {
    return status === 'PAID' || status === 'SHIPPED' || status === 'REFUNDED';
  }

  downloadInvoice(): void {
    if (!this.order) return;
    this.ordersService.downloadInvoice(this.order.id);
  }
}
