import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { CartService, CartItem } from '../../core/cart/cart.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './cart.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./cart.scss'],
})
export class CartPage {
  private cart = inject(CartService);
  private auth = inject(AuthService);
  private router = inject(Router);

  cart$ = this.cart.cart$;

  readonly SHIPPING_STANDARD = 15;
  readonly FREE_SHIPPING_MIN = 200;

  get isAuthenticated(): boolean {
    return this.auth.isAuthenticated();
  }

  /* ======================
   * HELPERS
   * ====================== */
  img(it: CartItem) {
    return it.imageUrl || 'https://dummyimage.com/600x400/eeeeee/111111&text=TechReturns';
  }

  fmt(n: number) {
    return `$${Number(n || 0).toFixed(2)}`;
  }

  lineTotal(it: CartItem) {
    return it.price * it.quantity;
  }

  /* ======================
   * TOTALS (NO TAX HERE)
   * ====================== */
  get subtotal(): number {
    return this.cart.subtotal;
  }

  get itemsCount(): number {
    return this.cart.count;
  }

  get shipping(): number {
    if (this.itemsCount <= 0) return 0;
    if (this.subtotal >= this.FREE_SHIPPING_MIN) return 0;
    return this.SHIPPING_STANDARD;
  }

  get estimatedTotal(): number {
    return this.subtotal + this.shipping;
  }

  /* ======================
   * CART ACTIONS
   * ====================== */
  inc(productId: string) {
    this.cart.inc(productId);
  }

  dec(productId: string) {
    this.cart.dec(productId);
  }

  remove(productId: string) {
    this.cart.remove(productId);
  }

  clear() {
    this.cart.clear();
  }

  /* ======================
   * CHECKOUT
   * ====================== */
  goCheckout() {
    if (!this.isAuthenticated) {
      this.router.navigate(['/login'], {
        queryParams: { returnUrl: '/cart' },
      });
      return;
    }

    if (!this.cart.snapshot.length) return;
    this.router.navigate(['/checkout']);
  }

  goLogin() {
    this.router.navigate(['/login'], {
      queryParams: { returnUrl: '/cart' },
    });
  }
}
