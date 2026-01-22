import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

import { CartService, CartItem } from '../../core/cart/cart.service';
import { Address } from '../../core/cart/address.model';
import { AddressModalComponent } from './address-modal.component';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterModule, AddressModalComponent],
  templateUrl: './cart.html',
  styleUrls: ['./cart.scss'],
})
export class CartPage {
  private cart = inject(CartService);
  private router = inject(Router);

  cart$ = this.cart.cart$;

  readonly SHIPPING_STANDARD = 15;
  readonly FREE_SHIPPING_MIN = 200;

  showAddressModal = false;
  address: Address | null = this.cart.addressSnapshot;

  /* ======================
   * HELPERS
   * ====================== */
  img(it: CartItem) {
    return (
      it.imageUrl ||
      'https://dummyimage.com/600x400/eeeeee/111111&text=TechReturns'
    );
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

  /**
   * ⚠️ SOLO ESTIMADO
   * Stripe calculará el tax real en checkout
   */
  get estimatedTotal(): number {
    return this.subtotal + this.shipping;
  }

  /* ======================
   * CART ACTIONS
   * ====================== */
  inc(productId: string, qty: number) {
    this.cart.setQty(productId, qty + 1);
  }

  dec(productId: string, qty: number) {
    const next = qty - 1;
    if (next <= 0) this.cart.remove(productId);
    else this.cart.setQty(productId, next);
  }

  remove(productId: string) {
    this.cart.remove(productId);
  }

  clear() {
    this.cart.clear();
  }

  /* ======================
   * ADDRESS
   * ====================== */
  onAddressSaved(addr: Address) {
    this.address = addr;
    this.cart.setAddress(addr);
    this.showAddressModal = false;
  }

  /* ======================
   * CHECKOUT
   * ====================== */
  goCheckout() {
    if (!this.cart.snapshot.length) return;
    if (!this.address) return;

    this.router.navigate(['/checkout']);
  }
}
