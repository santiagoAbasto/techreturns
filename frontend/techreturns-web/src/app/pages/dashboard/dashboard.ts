import { Component, inject, OnInit, signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';

import { AuthService } from '../../core/services/auth.service';
import { ProductsService } from '../../core/services/products.service';
import { CartService } from '../../core/cart/cart.service';
import { ProductsResponse, Product } from '../../core/models/product.model';
import { OrderUserService } from '../../core/services/order-user.service';
import { Order } from '../../core/models/order.model';
import { getProductMainImage } from '../../core/utils/product-image.util';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {
  private auth = inject(AuthService);
  private router = inject(Router);
  private productsApi = inject(ProductsService);
  private cart = inject(CartService);
  private ordersApi = inject(OrderUserService);

  user$ = this.auth.user$;

  loading = signal(false);
  products = signal<Product[]>([]);
  meta = signal({
    page: 1,
    limit: 12,
    total: 0,
    pages: 0,
  });
  page = signal(1);
  recentOrders = signal<Order[]>([]);
  ordersLoading = signal(true);

  private search$ = new Subject<string>();
  private searchValue = '';

  ngOnInit() {
    this.loadProducts();
    this.loadOrders();

    this.search$
      .pipe(debounceTime(350), distinctUntilChanged())
      .subscribe(value => {
        this.searchValue = value;
        this.page.set(1);
        this.loadProducts();
      });
  }

  goHome() {
    this.router.navigateByUrl('/');
  }

  onSearch(value: string) {
    this.search$.next(value.trim());
  }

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
          this.meta.set({ ...this.meta(), total: 0, pages: 0 });
        },
        complete: () => this.loading.set(false),
      });
  }

  loadOrders() {
    this.ordersLoading.set(true);

    this.ordersApi.getMyOrders().subscribe({
      next: (orders) => {
        this.recentOrders.set(
          (orders ?? [])
            .map(order => ({
              ...order,
              subtotal: Number(order.subtotal),
              tax: Number(order.tax),
              discount: Number(order.discount),
              total: Number(order.total),
            }))
            .slice(0, 3),
        );
        this.ordersLoading.set(false);
      },
      error: () => {
        this.recentOrders.set([]);
        this.ordersLoading.set(false);
      },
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

  img(p: Product): string {
    return getProductMainImage(p);
  }

  addToCart(p: Product) {
    this.cart.add({
      productId: p.id,
      title: p.title,
      price: Number(p.price),
      stock: Number(p.stock),
      imageUrl: getProductMainImage(p),
    });
  }

  orderTotal(order: Order): string {
    return Number(order.total).toFixed(2);
  }
}
