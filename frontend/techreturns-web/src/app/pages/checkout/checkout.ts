import { Component, inject } from '@angular/core';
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
  styleUrl: './checkout.scss',
})
export class Checkout {
  private cart = inject(CartService);
  private auth = inject(AuthService);
  private orders = inject(OrderPaymentService);
  private router = inject(Router);

  loading = false;
  error: string | null = null;

  user$ = this.auth.user$;
  cart$: Observable<CartItem[]> = this.cart.cart$;

  get subtotal(): number {
    return this.cart.subtotal;
  }

  get shipping(): number {
    return this.cart.shipping;
  }

  get estimatedTotal(): number {
    return this.subtotal + this.shipping;
  }

  confirm(): void {
    if (this.loading) return;

    if (!this.cart.snapshot.length) {
      this.error = 'El carrito está vacío';
      return;
    }

    this.loading = true;
    this.error = null;

    this.orders.createOrder({
      items: this.cart.snapshot.map(it => ({
        productId: it.productId,
        quantity: it.quantity,
      })),
    }).subscribe({
      next: order => {
        this.orders.createCheckoutSession(order.id).subscribe({
          next: res => {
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
