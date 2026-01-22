import { Component, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Subscription, timer, of } from 'rxjs';
import { switchMap, catchError, takeWhile } from 'rxjs/operators';

import { OrderPaymentService } from '../../core/services/order-payment.service';
import { CartService } from '../../core/cart/cart.service';
import { Order } from '../../core/models/order.model';

@Component({
  selector: 'app-checkout-success',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
  <div class="wrap">
    <div class="card">
      <h1>✅ Pago procesado</h1>

      <p>
        Stripe recibió tu pago.
        <br />
        <strong>Confirmando estado final…</strong>
      </p>

      <div class="meta" *ngIf="sessionId">
        <div><span>Session:</span> <strong>{{ sessionId }}</strong></div>
      </div>

      <div class="meta ok" *ngIf="order">
        <div><span>Orden:</span> <strong>{{ order.orderNumber }}</strong></div>
        <div><span>Estado:</span> <strong>{{ order.status }}</strong></div>
        <div><span>Total:</span> <strong>\${{ toMoney(order.total) }}</strong></div>
      </div>

      <div class="meta warn" *ngIf="!paid && attempts > 0 && sessionId">
        Esperando confirmación del webhook… intento {{ attempts }}/{{ maxAttempts }}
      </div>

      <div class="meta warn" *ngIf="!sessionId">
        No se encontró <strong>session_id</strong> en la URL.
      </div>

      <div class="actions">
        <button class="btn" (click)="goOrders()">Ver mis órdenes</button>
        <button class="btn secondary" (click)="goHome()">Seguir comprando</button>
      </div>

      <small class="hint" *ngIf="sessionId && !paid">
        Si aún aparece <strong>PENDING</strong>, esperá unos segundos.
        Stripe confirma con webhook.
      </small>
    </div>
  </div>
  `,
  styles: [`
    .wrap{min-height:70vh;display:grid;place-items:center;padding:24px}
    .card{max-width:560px;width:100%;padding:22px;border-radius:16px;border:1px solid #e5e7eb;background:#fff}
    h1{margin:0 0 10px;font-size:22px}
    p{margin:0 0 14px;line-height:1.5;color:#374151}
    .meta{padding:12px;border-radius:12px;background:#f9fafb;border:1px solid #eee;margin-bottom:14px}
    .meta span{color:#6b7280}
    .meta.ok{background:#ecfdf5;border-color:#a7f3d0}
    .meta.warn{background:#fff7ed;border-color:#fed7aa;color:#7c2d12}
    .actions{display:flex;gap:10px;flex-wrap:wrap}
    .btn{padding:10px 14px;border-radius:12px;border:0;background:#111827;color:#fff;cursor:pointer}
    .btn.secondary{background:#f3f4f6;color:#111827}
    .hint{display:block;margin-top:12px;color:#6b7280}
  `],
})
export class CheckoutSuccessPage implements OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private payments = inject(OrderPaymentService);
  private cart = inject(CartService);

  // Stripe manda session_id en la URL
  sessionId = this.route.snapshot.queryParamMap.get('session_id');

  order: Order | null = null;
  paid = false;

  attempts = 0;
  maxAttempts = 20; // ~30s (20 * 1.5s)

  private sub?: Subscription;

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

  goOrders() {
    this.router.navigateByUrl('/orders');
  }

  goHome() {
    this.router.navigateByUrl('/');
  }
}
