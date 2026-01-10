import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { CartItem, CartTotals } from '../models/cart.model';

const STORAGE_KEY = 'techreturns_cart_v1';

@Injectable({ providedIn: 'root' })
export class CartService {
  private itemsSubject = new BehaviorSubject<CartItem[]>(this.load());
  items$ = this.itemsSubject.asObservable();

  /** Snapshot actual */
  get items(): CartItem[] {
    return this.itemsSubject.value;
  }

  /** Totales calculados */
  get totals(): CartTotals {
    const items = this.items;
    const itemsCount = items.reduce((acc, it) => acc + it.qty, 0);
    const subtotal = items.reduce((acc, it) => acc + it.qty * it.price, 0);
    return { itemsCount, subtotal };
  }

  add(product: {
    id: string;
    title: string;
    price: number;
    stock: number;
    imageUrl?: string | null;
  }, qty = 1) {
    const items = [...this.items];
    const idx = items.findIndex(i => i.id === product.id);

    if (idx >= 0) {
      const nextQty = items[idx].qty + qty;
      items[idx].qty = Math.min(nextQty, product.stock); // no pasar stock
    } else {
      items.push({
        id: product.id,
        title: product.title,
        price: Number(product.price),
        stock: Number(product.stock),
        imageUrl: product.imageUrl ?? null,
        qty: Math.min(qty, product.stock),
      });
    }

    this.commit(items);
  }

  inc(id: string) {
    const items = [...this.items];
    const idx = items.findIndex(i => i.id === id);
    if (idx < 0) return;

    items[idx].qty = Math.min(items[idx].qty + 1, items[idx].stock);
    this.commit(items);
  }

  dec(id: string) {
    const items = [...this.items];
    const idx = items.findIndex(i => i.id === id);
    if (idx < 0) return;

    items[idx].qty = items[idx].qty - 1;
    if (items[idx].qty <= 0) items.splice(idx, 1);

    this.commit(items);
  }

  setQty(id: string, qty: number) {
    const items = [...this.items];
    const idx = items.findIndex(i => i.id === id);
    if (idx < 0) return;

    const safe = Math.max(0, Math.min(Number(qty || 0), items[idx].stock));
    if (safe === 0) items.splice(idx, 1);
    else items[idx].qty = safe;

    this.commit(items);
  }

  remove(id: string) {
    const items = this.items.filter(i => i.id !== id);
    this.commit(items);
  }

  clear() {
    this.commit([]);
  }

  // ===== helpers =====
  private commit(items: CartItem[]) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    this.itemsSubject.next(items);
  }

  private load(): CartItem[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as CartItem[];
      if (!Array.isArray(parsed)) return [];
      return parsed.map(it => ({
        ...it,
        price: Number(it.price),
        stock: Number(it.stock),
        qty: Number(it.qty),
      }));
    } catch {
      return [];
    }
  }
}