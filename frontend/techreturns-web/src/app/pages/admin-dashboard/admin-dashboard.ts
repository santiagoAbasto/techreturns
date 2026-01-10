import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';

import { AuthService } from '../../core/services/auth.service';
import { ProductsService } from '../../core/services/products.service';
import { CartService } from '../../core/services/cart.service';
import { ProductsResponse } from '../../core/models/product.model';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.scss',
})
export class AdminDashboard implements OnInit, OnDestroy {
  // ===== services =====
  private auth = inject(AuthService);
  private router = inject(Router);
  private productsService = inject(ProductsService);
  private cart = inject(CartService);

  // ===== state =====
  user$ = this.auth.user$;

  products: any[] = [];
  meta = {
    page: 1,
    limit: 12,
    total: 0,
    pages: 0,
  };

  // ===== search =====
  private search$ = new Subject<string>();
  private destroy$ = new Subject<void>();
  searchValue = '';

  // ===== lifecycle =====
  ngOnInit() {
    // carga inicial
    this.loadProducts();

    // búsqueda con debounce (Amazon-like)
    this.search$
      .pipe(
        debounceTime(400),
        distinctUntilChanged(),
        takeUntil(this.destroy$),
      )
      .subscribe(value => {
        this.searchValue = value;
        this.meta.page = 1;
        this.loadProducts();
      });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ===== auth =====
  logout() {
    this.auth.logout();
    this.router.navigateByUrl('/login');
  }

  // ===== search =====
  onSearch(value: string) {
    this.search$.next(value.trim());
  }

  // ===== products =====
  loadProducts() {
    this.productsService
      .getProducts({
        q: this.searchValue || undefined,
        page: this.meta.page,
        limit: this.meta.limit,
      })
      .subscribe({
        next: (res: ProductsResponse) => {
          this.products = res.items;
          this.meta = res.meta;
        },
        error: () => {
          this.products = [];
          this.meta = {
            ...this.meta,
            total: 0,
            pages: 0,
          };
        },
      });
  }

  prevPage() {
    if (this.meta.page > 1) {
      this.meta.page--;
      this.loadProducts();
    }
  }

  nextPage() {
    if (this.meta.page < this.meta.pages) {
      this.meta.page++;
      this.loadProducts();
    }
  }

  // ===== CART (3.2.5 REAL) =====
  addToCart(p: any) {
    this.cart.add({
      id: p.id,
      title: p.title,
      price: Number(p.price),
      stock: Number(p.stock),
      imageUrl: p.imageUrl,
    });
  }
}
