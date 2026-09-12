import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-checkout-error',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
	  <section class="wrap">
	    <div class="card">
        <span class="eyebrow">Checkout support</span>
	      <h1>We could not complete the payment</h1>

	      <p class="msg">{{ message }}</p>

	      <div class="meta" *ngIf="sessionId">
	        <div><span>Session</span> <strong>{{ sessionId }}</strong></div>
	      </div>

	      <div class="actions">
	        <button class="btn" (click)="retry()">Try checkout again</button>
	        <button class="btn secondary" (click)="goCart()">Return to cart</button>
	      </div>

	      <small class="hint">
	        Your order may stay in <strong>PENDING</strong> if the payment was not confirmed.
	        If you were charged, check your orders page before trying again.
	      </small>
	    </div>
	  </section>
	  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  styles: [`
	    .wrap{min-height:70vh;display:grid;place-items:center;padding:24px}
	    .card{max-width:640px;width:100%;padding:28px;border-radius:28px;border:1px solid #d5d9d9;background:#fff;box-shadow:0 18px 42px rgba(15,17,17,.1)}
      .eyebrow{display:inline-flex;align-items:center;min-height:28px;padding:0 10px;border-radius:999px;background:#131921;color:#fff;font-size:12px;font-weight:800;letter-spacing:.05em;text-transform:uppercase}
	    h1{margin:14px 0 10px;font-size:34px;line-height:.98;letter-spacing:-.04em}
	    .msg{margin:0 0 14px;line-height:1.65;color:#7c2d12;background:#fff7ed;border:1px solid #fed7aa;padding:14px 16px;border-radius:18px}
	    .meta{padding:14px 16px;border-radius:18px;background:#f9fafb;border:1px solid #e5e7eb;margin-bottom:14px}
      .meta div{display:flex;justify-content:space-between;gap:16px;align-items:center}
	    .meta span{color:#6b7280;font-size:12px;text-transform:uppercase;letter-spacing:.05em;font-weight:800}
	    .actions{display:flex;gap:10px;flex-wrap:wrap}
	    .btn{padding:0 18px;min-height:46px;border-radius:999px;border:1px solid #111827;background:#111827;color:#fff;cursor:pointer;font-weight:800}
	    .btn.secondary{background:#fff;color:#111827;border-color:#c7d0d9}
	    .hint{display:block;margin-top:12px;color:#6b7280;line-height:1.6}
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
