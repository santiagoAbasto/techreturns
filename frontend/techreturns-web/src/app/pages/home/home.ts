import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged, startWith } from 'rxjs/operators';

import { ProductsService } from '../../core/services/products.service';
import { CartService } from '../../core/services/cart.service';
import { Product, ProductsMeta } from '../../core/models/product.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './home.html',
  styleUrls: ['./home.scss'],
})
export class Home implements OnInit {
  private productsApi = inject(ProductsService);
  private cart = inject(CartService);

  search = new FormControl<string>('', { nonNullable: true });

  loading = false;
  items: Product[] = [];
  meta: ProductsMeta = { page: 1, limit: 12, total: 0, pages: 0 };

  ngOnInit() {
    // carga inicial
    this.fetch();

    // búsqueda con debounce
    this.search.valueChanges
      .pipe(startWith(''), debounceTime(350), distinctUntilChanged())
      .subscribe((q) => {
        this.meta.page = 1;
        this.fetch(q);
      });
  }

  fetch(q?: string) {
    this.loading = true;
    this.productsApi
      .getProducts({
        q: q?.trim() || undefined,
        page: this.meta.page,
        limit: this.meta.limit,
      })
      .subscribe({
        next: (res) => {
          this.items = res.items;
          this.meta = res.meta;
        },
        error: () => {
          this.items = [];
          this.meta = { page: 1, limit: 12, total: 0, pages: 0 };
        },
        complete: () => (this.loading = false),
      });
  }

  nextPage() {
    if (this.meta.page < this.meta.pages) {
      this.meta.page++;
      this.fetch(this.search.value);
    }
  }

  prevPage() {
    if (this.meta.page > 1) {
      this.meta.page--;
      this.fetch(this.search.value);
    }
  }

  // ===== 🛒 CART =====
  addToCart(p: Product) {
    this.cart.add({
      id: p.id,
      title: p.title,
      price: Number(p.price),
      stock: Number(p.stock),
      imageUrl: p.imageUrl,
    });
  }

  // helpers
  fmtPrice(p: string | number) {
    const n = typeof p === 'string' ? Number(p) : p;
    return isNaN(n) ? p : `$${n.toFixed(2)}`;
  }

  img(p: Product) {
    return p.imageUrl || 'https://dummyimage.com/600x400/eeeeee/111111&text=TechReturns';
  }
}
