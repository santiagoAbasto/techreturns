import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject } from 'rxjs';

/* =====================================================
   TYPES
===================================================== */
export type CartItem = {
  productId: string;
  title: string;
  price: number;
  quantity: number;

  imageUrl?: string;
  stock?: number;
};


export type ShippingAddress = {
  fullName: string;
  phone: string;
  street: string;
  extra?: string;
  city: string;
  state: string;
  zip: string;
  country: string;
};

/* =====================================================
   STORAGE KEYS
===================================================== */
const CART_KEY = 'techreturns_cart_v1';
const ADDRESS_KEY = 'techreturns_address_v1';
const GUEST_SCOPE = 'guest';

/* =====================================================
   SERVICE
===================================================== */
@Injectable({
  providedIn: 'root',
})
export class CartService {
  private storageScope = GUEST_SCOPE;

  constructor(@Inject(PLATFORM_ID) private platformId: object) {
    this.itemsSubject.next(this.readCart());
    this.addressSubject.next(this.readAddress());
  }

  /* ======================
     STATE
  ====================== */
  private itemsSubject = new BehaviorSubject<CartItem[]>([]);
  cart$ = this.itemsSubject.asObservable();

  private addressSubject = new BehaviorSubject<ShippingAddress | null>(null);
  address$ = this.addressSubject.asObservable();

  /* ======================
     SNAPSHOTS
  ====================== */
  get snapshot(): CartItem[] {
    return this.itemsSubject.value;
  }

  get addressSnapshot(): ShippingAddress | null {
    return this.addressSubject.value;
  }

  /* ======================
     COUNTERS
  ====================== */
  get count(): number {
    return this.snapshot.reduce((sum, i) => sum + i.quantity, 0);
  }

  /* ======================
     CART OPS
  ====================== */
  add(item: Omit<CartItem, 'quantity'>, quantity = 1) {
    const items = [...this.snapshot];
    const existing = items.find(i => i.productId === item.productId);

    if (existing) {
      const nextQty = existing.quantity + quantity;

      if (
        item.stock !== undefined &&
        nextQty > item.stock
      ) {
        throw new Error(`Stock insuficiente. Disponible: ${item.stock}`);
      }

      existing.quantity = nextQty;
    } else {
      if (
        item.stock !== undefined &&
        quantity > item.stock
      ) {
        throw new Error(`Stock insuficiente. Disponible: ${item.stock}`);
      }

      items.push({
        ...item,
        quantity,
      });
    }

    this.commit(items);
  }


  inc(productId: string) {
    const items = [...this.snapshot];
    const item = items.find(i => i.productId === productId);
    if (!item) return;

    if (item.stock !== undefined && item.quantity + 1 > item.stock) {
      throw new Error(`Stock insuficiente. Disponible: ${item.stock}`);
    }

    item.quantity++;
    this.commit(items);
  }

  dec(productId: string) {
    let items = [...this.snapshot];
    const item = items.find(i => i.productId === productId);
    if (!item) return;

    item.quantity--;
    if (item.quantity <= 0) {
      items = items.filter(i => i.productId !== productId);
    }

    this.commit(items);
  }

  remove(productId: string) {
    this.commit(
      this.snapshot.filter(i => i.productId !== productId),
    );
  }

  clear() {
    this.commit([]);
    this.clearAddress();
  }

  attachUser(userId: string) {
    if (!this.isBrowser()) {
      return;
    }

    this.storageScope = userId || GUEST_SCOPE;
    this.migrateLegacyCartIfNeeded();
    this.itemsSubject.next(this.readCart());
    this.addressSubject.next(this.readAddress());
  }

  detachUser() {
    this.storageScope = GUEST_SCOPE;
    this.itemsSubject.next([]);
    this.addressSubject.next(null);
  }

  /* ======================
     ADDRESS
  ====================== */
  setAddress(address: ShippingAddress) {
    if (!this.isBrowser()) {
      this.addressSubject.next(address);
      return;
    }

    localStorage.setItem(this.addressStorageKey(), JSON.stringify(address));
    this.addressSubject.next(address);
  }

  clearAddress() {
    if (!this.isBrowser()) {
      this.addressSubject.next(null);
      return;
    }

    localStorage.removeItem(this.addressStorageKey());
    this.addressSubject.next(null);
  }

  /* ======================
     TOTALS
  ====================== */
  get subtotal(): number {
    return Number(
      this.snapshot
        .reduce((sum, i) => sum + i.price * i.quantity, 0)
        .toFixed(2),
    );
  }

  /**
   * ⚠️ Stripe calcula shipping real
   */
  get shipping(): number {
    return 0;
  }

  /**
   * ⚠️ Stripe calcula tax real
   */
  get tax(): number {
    return 0;
  }

  /**
   * Solo estimado (UI)
   */
  get total(): number {
    return Number((this.subtotal + this.shipping + this.tax).toFixed(2));
  }

  private isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }

  /* ======================
     STORAGE
  ====================== */
  private commit(items: CartItem[]) {
    if (!this.isBrowser()) {
      this.itemsSubject.next(items);
      return;
    }

    localStorage.setItem(this.cartStorageKey(), JSON.stringify(items));
    this.itemsSubject.next(items);
  }

  private readCart(): CartItem[] {
    if (!this.isBrowser()) {
      return [];
    }

    try {
      const raw = localStorage.getItem(this.cartStorageKey());
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  }

  private readAddress(): ShippingAddress | null {
    if (!this.isBrowser()) {
      return null;
    }

    try {
      const raw = localStorage.getItem(this.addressStorageKey());
      return raw ? (JSON.parse(raw) as ShippingAddress) : null;
    } catch {
      return null;
    }
  }

  private cartStorageKey(): string {
    return `${CART_KEY}_${this.storageScope}`;
  }

  private addressStorageKey(): string {
    return `${ADDRESS_KEY}_${this.storageScope}`;
  }

  private migrateLegacyCartIfNeeded() {
    const legacyCart = localStorage.getItem(CART_KEY);
    const scopedCart = localStorage.getItem(this.cartStorageKey());

    if (legacyCart && !scopedCart) {
      localStorage.setItem(this.cartStorageKey(), legacyCart);
    }

    const legacyAddress = localStorage.getItem(ADDRESS_KEY);
    const scopedAddress = localStorage.getItem(this.addressStorageKey());

    if (legacyAddress && !scopedAddress) {
      localStorage.setItem(this.addressStorageKey(), legacyAddress);
    }

    localStorage.removeItem(CART_KEY);
    localStorage.removeItem(ADDRESS_KEY);
  }
}
