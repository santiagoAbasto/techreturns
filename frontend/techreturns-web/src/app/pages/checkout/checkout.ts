import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { Observable } from 'rxjs';

import { CartService, CartItem, ShippingAddress } from '../../core/cart/cart.service';
import { AuthService } from '../../core/services/auth.service';
import { OrderPaymentService } from '../../core/services/order-payment.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './checkout.html',
  changeDetection: ChangeDetectionStrategy.Eager,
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
  address$ = this.cart.address$;

  get subtotal(): number {
    return this.cart.subtotal;
  }

  get shipping(): number {
    return this.cart.shipping;
  }

  get estimatedTotal(): number {
    return this.subtotal + this.shipping;
  }

  get itemCount(): number {
    return this.cart.count;
  }

  get hasItems(): boolean {
    return this.cart.snapshot.length > 0;
  }

  get hasAddress(): boolean {
    return !!this.cart.addressSnapshot;
  }

  formatAddress(address: ShippingAddress | null): string {
    if (!address) {
      return 'Add a shipping address from the header delivery picker before you continue to payment.';
    }

    const lineTwo = [address.city, address.state, address.zip].filter(Boolean).join(', ');
    return [
      address.fullName,
      address.street,
      address.extra,
      lineTwo,
      address.country,
    ]
      .filter(Boolean)
      .join(' · ');
  }

  confirm(): void {
    if (this.loading) return;

    if (!this.cart.snapshot.length) {
      this.error = 'Your cart is empty.';
      return;
    }

    if (!this.cart.addressSnapshot) {
      this.error = 'Add a shipping address before continuing to payment.';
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
            this.error = 'We could not start the payment session.';
            this.loading = false;
          },
        });
      },
      error: () => {
        this.error = 'We could not create your order.';
        this.loading = false;
      },
    });
  }

  goToCart(): void {
    this.router.navigateByUrl('/cart');
  }

  openAddressPicker(): void {
    this.error = null;
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('techreturns:open-address-modal'));
    }
  }

  proceedToPayment(): void {
    this.confirm();
  }
}
