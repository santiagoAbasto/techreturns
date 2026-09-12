import { Component, inject, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Subscription, timer, of } from 'rxjs';
import { switchMap, catchError, takeWhile } from 'rxjs/operators';

import { OrderPaymentService } from '../../core/services/order-payment.service';
import { CartService } from '../../core/cart/cart.service';
import { Order } from '../../core/models/order.model';
import { OrderUserService } from '../../core/services/order-user.service';

@Component({
  selector: 'app-checkout-success',
  standalone: true,
  imports: [CommonModule, RouterModule, CurrencyPipe, DatePipe],
  template: `
      <section class="wrap">
        <div class="hero-card">
          <div class="hero-copy">
            <span class="eyebrow">Checkout success</span>
            <h1>{{ paid ? 'Your order is confirmed' : 'We are finalizing your payment' }}</h1>
            <p>
              {{ paid
                ? 'Everything looks good. Your receipt, shipping snapshot and invoice are now tied to your account.'
                : 'Stripe accepted the payment request. We are waiting for the final secure webhook confirmation before locking the order as paid.' }}
            </p>

            <div class="actions">
              <button class="btn" (click)="goOrders()">Open my orders</button>
              <button class="btn secondary" (click)="goHome()">Continue shopping</button>
              <button
                *ngIf="order && paid"
                class="btn secondary"
                (click)="downloadInvoice()"
              >
                Download invoice
              </button>
            </div>
          </div>

          <div class="hero-summary">
            <div class="summary-card">
              <span class="label">Session</span>
              <strong>{{ shortSessionId }}</strong>
            </div>
            <div class="summary-card" *ngIf="order">
              <span class="label">Order</span>
              <strong>{{ order.orderNumber }}</strong>
            </div>
            <div class="summary-card" *ngIf="order">
              <span class="label">Total</span>
              <strong>{{ order.total | currency:order.currency }}</strong>
            </div>
          </div>
        </div>

        <section class="state-card warn" *ngIf="!paid && attempts > 0 && sessionId">
          <span class="state-pill">Syncing</span>
          <h2>Waiting for Stripe webhook confirmation</h2>
          <p>Attempt {{ attempts }} of {{ maxAttempts }}. Your order page will update automatically as soon as the backend confirms the final payment event.</p>
        </section>

        <section class="state-card warn" *ngIf="!sessionId">
          <span class="state-pill">Missing</span>
          <h2>No session ID found</h2>
          <p>We could not find the <strong>session_id</strong> in this URL, so the success page cannot resolve the related order.</p>
        </section>

        <section class="content-grid" *ngIf="order">
          <article class="surface-card">
            <div class="section-head">
              <div>
                <span class="label">Order snapshot</span>
                <h2>Status and purchase summary</h2>
              </div>
              <span class="status-pill" [class]="statusClass(order.status)">
                {{ statusLabel(order.status) }}
              </span>
            </div>

            <div class="meta-grid">
              <div class="meta-box">
                <span class="label">Placed</span>
                <strong>{{ order.createdAt | date:'medium' }}</strong>
              </div>
              <div class="meta-box" *ngIf="order.paidAt">
                <span class="label">Paid</span>
                <strong>{{ order.paidAt | date:'medium' }}</strong>
              </div>
              <div class="meta-box">
                <span class="label">Items</span>
                <strong>{{ itemCount(order) }}</strong>
              </div>
            </div>

            <div class="item-list">
              <div class="item-row" *ngFor="let item of order.items">
                <div>
                  <strong>{{ item.title }}</strong>
                  <p>Qty {{ item.quantity }}</p>
                </div>
                <strong>{{ item.subtotal | currency:order.currency }}</strong>
              </div>
            </div>
          </article>

          <aside class="side-stack">
            <article class="surface-card" *ngIf="order.shippingAddress">
              <div class="section-head compact">
                <div>
                  <span class="label">Shipping</span>
                  <h2>Delivery address</h2>
                </div>
              </div>
              <div class="address-block">
                <strong>{{ order.shippingAddress.fullName }}</strong>
                <p>{{ order.shippingAddress.street }}</p>
                <p *ngIf="order.shippingAddress.extra">{{ order.shippingAddress.extra }}</p>
                <p>{{ order.shippingAddress.city }}, {{ order.shippingAddress.state }} {{ order.shippingAddress.zip }}</p>
                <p>{{ order.shippingAddress.country }}</p>
              </div>
            </article>

            <article class="surface-card">
              <div class="section-head compact">
                <div>
                  <span class="label">Next steps</span>
                  <h2>What happens now</h2>
                </div>
              </div>
              <div class="step-list">
                <div class="step">Your order stays available in your account history.</div>
                <div class="step">The invoice PDF will reflect the final payment snapshot.</div>
                <div class="step">Shipping updates will appear on the order detail page.</div>
              </div>
            </article>
          </aside>
        </section>
      </section>
		  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  styles: [`
        .wrap{max-width:1240px;margin:0 auto;padding:28px 20px 56px}
        .hero-card,.surface-card,.state-card{border:1px solid #d5d9d9;background:#fff;box-shadow:0 12px 28px rgba(15,17,17,.08);border-radius:28px}
        .hero-card{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(280px,.85fr);gap:24px;padding:30px;background:radial-gradient(circle at top right,rgba(255,216,20,.18),transparent 24%),linear-gradient(135deg,#fff9de 0%,#fff 58%);margin-bottom:22px}
        .eyebrow,.state-pill{display:inline-flex;align-items:center;min-height:28px;padding:0 10px;border-radius:999px;background:#131921;color:#fff;font-size:11px;font-weight:700;letter-spacing:.05em;text-transform:uppercase}
        h1{margin:14px 0 10px;font-size:clamp(1.85rem,3.3vw,2.9rem);line-height:1.02;letter-spacing:-.04em;font-weight:700}
        h2{margin:4px 0 0;font-size:22px;line-height:1.1;letter-spacing:-.025em;font-weight:700}
        p{margin:0;line-height:1.7;color:#607080;font-size:14px}
        .hero-summary{display:grid;gap:14px;align-content:start}
        .summary-card,.meta-box{display:grid;gap:6px;padding:18px;border-radius:20px;background:rgba(19,25,33,.045);border:1px solid rgba(19,25,33,.08)}
        .summary-card strong,.meta-box strong{font-size:20px;line-height:1.08;color:#111827;font-weight:700}
        .label{font-size:11px;color:#778391;text-transform:uppercase;letter-spacing:.05em;font-weight:700}
        .actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px}
        .btn{padding:0 18px;min-height:46px;border-radius:999px;border:1px solid #111827;background:#111827;color:#fff;cursor:pointer;font-weight:700}
        .btn.secondary{background:#fff;color:#111827;border-color:#c7d0d9}
        .state-card{display:grid;gap:10px;padding:24px;margin-bottom:22px}
        .state-card.warn{background:#fff7ed;border-color:#fed7aa}
        .content-grid{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(320px,.9fr);gap:18px}
        .surface-card{padding:24px}
        .side-stack{display:grid;gap:18px}
        .section-head{display:flex;justify-content:space-between;align-items:start;gap:16px;margin-bottom:18px}
        .section-head.compact{margin-bottom:14px}
        .status-pill{display:inline-flex;align-items:center;min-height:34px;padding:0 12px;border-radius:999px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.05em}
        .status-pill.pending{background:#fef3c7;color:#92400e}
        .status-pill.paid{background:#dcfce7;color:#166534}
        .status-pill.shipped{background:#dbeafe;color:#1d4ed8}
        .status-pill.cancelled{background:#fee2e2;color:#991b1b}
        .status-pill.refunded{background:#e0e7ff;color:#4338ca}
        .meta-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-bottom:18px}
        .item-list{display:grid;gap:12px}
        .item-row{display:flex;justify-content:space-between;gap:16px;align-items:start;padding:14px 16px;border-radius:18px;border:1px solid #edf1f1;background:#fbfcfc}
        .item-row p{margin-top:4px}
        .address-block{display:grid;gap:4px}
        .address-block strong{font-size:16px;color:#111827;font-weight:700}
        .step-list{display:grid;gap:10px}
        .step{padding:14px 16px;border-radius:16px;background:#f8fafc;border:1px solid #ebeff2;color:#45515f;line-height:1.65;font-size:14px}
        @media (max-width: 980px){.hero-card,.content-grid,.meta-grid{grid-template-columns:1fr}}
	  `],
})
export class CheckoutSuccessPage implements OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private payments = inject(OrderPaymentService);
  private cart = inject(CartService);
  private orders = inject(OrderUserService);

  // Stripe manda session_id en la URL
  sessionId = this.route.snapshot.queryParamMap.get('session_id');

  order: Order | null = null;
  paid = false;

  attempts = 0;
  maxAttempts = 20; // ~30s (20 * 1.5s)

  private sub?: Subscription;

  get shortSessionId(): string {
    return this.sessionId ? `${this.sessionId.slice(0, 18)}…` : 'Unavailable';
  }

  constructor() {
    if (!this.sessionId) return;

    this.sub = timer(0, 1500).pipe(
      switchMap(() => {
        this.attempts++;
        return this.payments.getOrderBySession(this.sessionId!);
      }),
      catchError((err) => {
        // No rompemos UI: seguimos intentando hasta maxAttempts
        // (si querés frenar en 404, lo ajustamos después)
        return of(null);
      }),
      takeWhile((order) => {
        // Si todavía no obtuvimos order, seguimos intentando
        if (!order) return this.attempts < this.maxAttempts;

        this.order = order;
        this.paid = order.status === 'PAID';

        return !this.paid && this.attempts < this.maxAttempts;
      }, true),
    ).subscribe((order) => {
      if (!order) return;

      this.order = order;
      this.paid = order.status === 'PAID';

      // ✅ recién cuando está PAID limpiamos el carrito
      if (this.paid) {
        this.cart.clear();
      }
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  toMoney(v: any): string {
    const n = typeof v === 'number' ? v : Number(v || 0);
    return n.toFixed(2);
  }

  itemCount(order: Order): number {
    return order.items.reduce((total, item) => total + Number(item.quantity || 0), 0);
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

  downloadInvoice(): void {
    if (!this.order) return;
    this.orders.downloadInvoice(this.order.id);
  }

  goOrders() {
    this.router.navigateByUrl('/orders');
  }

  goHome() {
    this.router.navigateByUrl('/');
  }
}
