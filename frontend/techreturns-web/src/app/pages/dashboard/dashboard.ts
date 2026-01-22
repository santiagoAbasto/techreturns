import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';

import { AuthService } from '../../core/services/auth.service';
import { ProductsService } from '../../core/services/products.service';
import { CartService } from '../../core/cart/cart.service';
import { ProductsResponse, Product } from '../../core/models/product.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {
  // ===== services =====
  private auth = inject(AuthService);
  private router = inject(Router);
  private productsApi = inject(ProductsService);
  private cart = inject(CartService);

  // ===== auth =====
  user$ = this.auth.user$;

  logout() {
    this.auth.logout();
    this.router.navigateByUrl('/login');
  }

  // ===== state (signals) =====
  loading = signal(false);
  products = signal<Product[]>([]);
  meta = signal({
    page: 1,
    limit: 12,
    total: 0,
    pages: 0,
  });

  page = signal(1);

  // ===== search =====
  private search$ = new Subject<string>();
  private searchValue = '';

  ngOnInit() {
    // carga inicial
    this.loadProducts();

    // búsqueda con debounce (Amazon-like)
    this.search$
      .pipe(
        debounceTime(350),
        distinctUntilChanged(),
      )
      .subscribe(value => {
        this.searchValue = value;
        this.page.set(1);
        this.loadProducts();
      });
  }

  onSearch(value: string) {
    this.search$.next(value.trim());
  }

  // ===== products =====
  loadProducts() {
    this.loading.set(true);

    this.productsApi
      .getProducts({
        q: this.searchValue || undefined,
        page: this.page(),
        limit: this.meta().limit,
      })
      .subscribe({
        next: (res: ProductsResponse) => {
          this.products.set(res.items);
          this.meta.set(res.meta);
        },
        error: () => {
          this.products.set([]);
          this.meta.set({
            ...this.meta(),
            total: 0,
            pages: 0,
          });
        },
        complete: () => this.loading.set(false),
      });
  }

  prevPage() {
    if (this.page() > 1) {
      this.page.set(this.page() - 1);
      this.loadProducts();
    }
  }

  nextPage() {
    if (this.page() < this.meta().pages) {
      this.page.set(this.page() + 1);
      this.loadProducts();
    }
  }

  // ===== 🛒 cart =====
  addToCart(p: Product) {
    this.cart.add({
      productId: p.id,   // ✅ CORRECTO
      title: p.title,
      price: Number(p.price),
      stock: Number(p.stock),
      imageUrl: p.imageUrl,
    });
  }
}
