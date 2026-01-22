import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import {
  Subject,
  debounceTime,
  distinctUntilChanged,
  takeUntil,
} from 'rxjs';

import { AuthService } from '../../core/services/auth.service';
import { ProductsService } from '../../core/services/products.service';
import { CartService } from '../../core/cart/cart.service';
import { ProductsResponse, Product } from '../../core/models/product.model';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-dashboard.html',
  styleUrls: ['./admin-dashboard.scss'],
})
export class AdminDashboard implements OnInit, OnDestroy {
  /* =========================
     SERVICES
  ========================== */
  private auth = inject(AuthService);
  private router = inject(Router);
  private productsService = inject(ProductsService);
  private cart = inject(CartService);

  /* =========================
     STATE
  ========================== */
  user$ = this.auth.user$;

  products: Product[] = [];
  meta = {
    page: 1,
    limit: 12,
    total: 0,
    pages: 0,
  };

  /* =========================
     SEARCH
  ========================== */
  private search$ = new Subject<string>();
  private destroy$ = new Subject<void>();
  searchValue = '';

  /* =========================
     LIFECYCLE
  ========================== */
  ngOnInit() {
    this.loadProducts();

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

  /* =========================
     AUTH
  ========================== */
  logout() {
    this.auth.logout();
    this.router.navigateByUrl('/login');
  }

  /* =========================
     SEARCH
  ========================== */
  onSearch(value: string) {
    this.search$.next(value.trim());
  }

  /* =========================
     PRODUCTS
  ========================== */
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

  /* =========================
     🛒 CART — ALINEADO
  ========================== */
  addToCart(p: Product) {
    try {
      this.cart.add({
        productId: p.id, // ✅ CLAVE
        title: p.title,
        price: Number(p.price),
        stock: Number(p.stock),
        imageUrl: p.imageUrl,
      });
    } catch (e: any) {
      alert(e?.message || 'No se pudo agregar al carrito');
    }
  }
}
