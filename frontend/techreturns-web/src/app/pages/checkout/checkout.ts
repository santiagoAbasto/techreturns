import {
  Component,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';

import { CartService, CartItem } from '../../core/cart/cart.service';
import { AuthService } from '../../core/services/auth.service';
import { OrderPaymentService } from '../../core/services/order-payment.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './checkout.html',
})
export class Checkout {
  /* ========================
     DEPENDENCIAS
  ======================== */
  private cart = inject(CartService);
  private auth = inject(AuthService);
  private orders = inject(OrderPaymentService);
  private router = inject(Router);

  /* ========================
     ESTADO UI
  ======================== */
  loading = false;
  error: string | null = null;

  /* ========================
     DATA TEMPLATE
  ======================== */
  user$ = this.auth.user$;
  cart$: Observable<CartItem[]> = this.cart.cart$;
  address = this.cart.addressSnapshot;

  /* ========================
     TOTALES
  ======================== */
  get subtotal(): number {
    return this.cart.subtotal;
  }

  get shipping(): number {
    return this.cart.shipping;
  }

  get estimatedTotal(): number {
    return this.subtotal + this.shipping;
  }

  /* ========================
     CONFIRMAR → STRIPE CHECKOUT
  ======================== */
  confirm(): void {
    if (this.loading) return;

    if (!this.address) {
      this.error = 'Falta dirección de entrega';
      return;
    }

    if (!this.cart.snapshot.length) {
      this.error = 'El carrito está vacío';
      return;
    }

    this.loading = true;
    this.error = null;

    /* 1️⃣ Crear orden en backend */
    this.orders.createOrder({
      items: this.cart.snapshot.map(it => ({
        productId: it.productId,
        quantity: it.quantity,
      })),
      address: this.address,
    }).subscribe({
      next: (order) => {
        /* 2️⃣ Crear Checkout Session */
        this.orders.createCheckoutSession(order.id).subscribe({
          next: (res: { url: string }) => {
            // 🔥 REDIRECT OFICIAL A STRIPE
            window.location.href = res.url;
          },
          error: () => {
            this.error = 'Error iniciando el pago';
            this.loading = false;
          },
        });
      },
      error: () => {
        this.error = 'Error creando la orden';
        this.loading = false;
      },
    });
  }
}
