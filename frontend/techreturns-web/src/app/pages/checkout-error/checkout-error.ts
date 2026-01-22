import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-checkout-error',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
  <div class="wrap">
    <div class="card">
      <h1>❌ No se pudo completar el pago</h1>

      <p class="msg">{{ message }}</p>

      <div class="meta" *ngIf="sessionId">
        <div><span>Session:</span> <strong>{{ sessionId }}</strong></div>
      </div>

      <div class="actions">
        <button class="btn" (click)="retry()">Intentar nuevamente</button>
        <button class="btn secondary" (click)="goCart()">Volver al carrito</button>
      </div>

      <small class="hint">
        Tu orden puede quedar <strong>PENDING</strong> si el pago no se confirmó.
        Si pagaste y no se refleja, revisá “Mis órdenes”.
      </small>
    </div>
  </div>
  `,
  styles: [`
    .wrap{min-height:70vh;display:grid;place-items:center;padding:24px}
    .card{max-width:560px;width:100%;padding:22px;border-radius:16px;border:1px solid #e5e7eb;background:#fff}
    h1{margin:0 0 10px;font-size:22px}
    .msg{margin:0 0 14px;line-height:1.5;color:#7c2d12;background:#fff7ed;border:1px solid #fed7aa;padding:12px;border-radius:12px}
    .meta{padding:12px;border-radius:12px;background:#f9fafb;border:1px solid #eee;margin-bottom:14px}
    .meta span{color:#6b7280}
    .actions{display:flex;gap:10px;flex-wrap:wrap}
    .btn{padding:10px 14px;border-radius:12px;border:0;background:#111827;color:#fff;cursor:pointer}
    .btn.secondary{background:#f3f4f6;color:#111827}
    .hint{display:block;margin-top:12px;color:#6b7280}
  `],
})
export class CheckoutErrorPage {
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  sessionId = this.route.snapshot.queryParamMap.get('session_id');

  message =
    this.route.snapshot.queryParamMap.get('message') ||
    'El pago fue cancelado o rechazado. Probá con otra tarjeta o intentá nuevamente.';

  retry() {
    // podés mandarlo a /checkout o a /cart según tu flujo
    this.router.navigateByUrl('/checkout');
  }

  goCart() {
    this.router.navigateByUrl('/cart');
  }
}
