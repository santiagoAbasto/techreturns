import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Address } from './address.model';

export type CartItem = {
  productId: string;
  title: string;
  price: number;
  imageUrl?: string | null;
  stock: number;
  quantity: number;
};

const LS_KEY = 'techreturns_cart_v1';
const LS_ADDRESS_KEY = 'techreturns_address_v1';

/* ======================
 * SHIPPING RULES (SINGLE SOURCE)
 * ====================== */
const FREE_SHIPPING_THRESHOLD = 200;
const STANDARD_SHIPPING_COST = 15;

@Injectable({ providedIn: 'root' })
export class CartService {
  /* ======================
   * CART ITEMS
   * ====================== */
  private readonly _cart$ = new BehaviorSubject<CartItem[]>(this.readCart());
  cart$ = this._cart$.asObservable();

  get snapshot(): CartItem[] {
    return this._cart$.value;
  }

  get count(): number {
    return this.snapshot.reduce((acc, it) => acc + (it.quantity || 0), 0);
  }

  /* ======================
   * SUBTOTAL
   * ====================== */
  get subtotal(): number {
    return this.snapshot.reduce(
      (acc, it) => acc + it.price * it.quantity,
      0
    );
  }

  /* ======================
   * SHIPPING LOGIC (🔥 CLAVE)
   * ====================== */
  get shipping(): number {
    return this.subtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : STANDARD_SHIPPING_COST;
  }

  get shippingLabel(): string {
    return this.shipping === 0
      ? 'Included'
      : `$${this.shipping.toFixed(2)}`;
  }

  /* ======================
   * TAX
   * ====================== */
  get tax(): number {
    const TAX_RATE = 0.07;
    return Number((this.subtotal * TAX_RATE).toFixed(2));
  }

  /* ======================
   * TOTAL
   * ====================== */
  get total(): number {
    return Number(
      (this.subtotal + this.tax + this.shipping).toFixed(2)
    );
  }

  /* ======================
   * ADDRESS
   * ====================== */
  private readonly _address$ = new BehaviorSubject<Address | null>(
    this.readAddress()
  );
  address$ = this._address$.asObservable();

  get addressSnapshot(): Address | null {
    return this._address$.value;
  }

  setAddress(address: Address) {
    localStorage.setItem(LS_ADDRESS_KEY, JSON.stringify(address));
    this._address$.next(address);
  }

  clearAddress() {
    localStorage.removeItem(LS_ADDRESS_KEY);
    this._address$.next(null);
  }

  /* ======================
   * CART ACTIONS
   * ====================== */
  add(item: Omit<CartItem, 'quantity'>, qty = 1) {
    const cart = [...this.snapshot];
    const idx = cart.findIndex(x => x.productId === item.productId);

    const currentQty = idx >= 0 ? cart[idx].quantity : 0;
    const nextQty = currentQty + qty;

    if (nextQty > item.stock) {
      throw new Error(`Stock insuficiente. Disponible: ${item.stock}`);
    }

    if (idx >= 0) {
      cart[idx] = { ...cart[idx], ...item, quantity: nextQty };
    } else {
      cart.push({ ...item, quantity: qty });
    }

    this.commit(cart);
  }

  setQty(productId: string, qty: number) {
    const cart = [...this.snapshot];
    const idx = cart.findIndex(x => x.productId === productId);
    if (idx < 0) return;

    const item = cart[idx];
    const nextQty = Math.max(1, Math.floor(Number(qty || 1)));

    if (nextQty > item.stock) {
      throw new Error(`Stock insuficiente. Disponible: ${item.stock}`);
    }

    cart[idx] = { ...item, quantity: nextQty };
    this.commit(cart);
  }

  inc(productId: string) {
    const it = this.snapshot.find(x => x.productId === productId);
    if (!it) return;
    this.setQty(productId, it.quantity + 1);
  }

  dec(productId: string) {
    const it = this.snapshot.find(x => x.productId === productId);
    if (!it) return;

    const next = it.quantity - 1;
    if (next <= 0) this.remove(productId);
    else this.setQty(productId, next);
  }

  remove(productId: string) {
    const cart = this.snapshot.filter(x => x.productId !== productId);
    this.commit(cart);
  }

  clear() {
    this.commit([]);
    this.clearAddress();
  }

  /* ======================
   * STORAGE
   * ====================== */
  private commit(cart: CartItem[]) {
    localStorage.setItem(LS_KEY, JSON.stringify(cart));
    this._cart$.next(cart);
  }

  private readCart(): CartItem[] {
    try {
      const raw = localStorage.getItem(LS_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  }

  private readAddress(): Address | null {
    try {
      const raw = localStorage.getItem(LS_ADDRESS_KEY);
      return raw ? (JSON.parse(raw) as Address) : null;
    } catch {
      return null;
    }
  }
}
