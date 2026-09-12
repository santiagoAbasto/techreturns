import {
  ChangeDetectorRef,
  Component,
  inject,
  Inject,
  NgZone,
  OnInit,
  PLATFORM_ID,
  ChangeDetectionStrategy
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';

import { Product } from '../../core/models/product.model';
import { Order } from '../../core/models/order.model';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-dashboard.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./admin-dashboard.scss'],
})
export class AdminDashboard implements OnInit {
  private router = inject(Router);
  private zone = inject(NgZone);
  private cdr = inject(ChangeDetectorRef);

  loading = true;
  error: string | null = null;
  metrics = {
    revenue: 0,
    totalOrders: 0,
    paidOrders: 0,
    pendingOrders: 0,
    totalProducts: 0,
    activeProducts: 0,
    lowStockProducts: 0,
    avgOrderValue: 0,
  };
  recentOrders: Order[] = [];
  lowStockProductsList: Product[] = [];
  private hasRequested = false;

  constructor(@Inject(PLATFORM_ID) private platformId: object) {
    if (isPlatformBrowser(this.platformId)) {
      queueMicrotask(() => {
        if (!this.hasRequested) {
          this.loadDashboard();
        }
      });
    }
  }

  ngOnInit() {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    if (!this.hasRequested) {
      this.loadDashboard();
    }
  }

  async loadDashboard() {
    this.hasRequested = true;
    this.loading = true;
    this.error = null;

    const token = localStorage.getItem('access_token');
    if (!token) {
      this.error = 'Admin session not available.';
      this.loading = false;
      return;
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 5000);

    try {
      const [productsResponse, ordersResponse] = await Promise.all([
        fetch(`${environment.apiUrl}/products/admin?page=1&limit=200`, {
          signal: controller.signal,
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
          },
        }),
        fetch(`${environment.apiUrl}/orders/admin/all`, {
          signal: controller.signal,
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
          },
        }),
      ]);

      if (!productsResponse.ok || !ordersResponse.ok) {
        throw new Error('Failed admin request');
      }

      const products = await productsResponse.json() as { items?: Product[] };
      const orders = await ordersResponse.json() as Order[];

      this.zone.run(() => {
        const normalizedOrders = (orders ?? []).map(order => ({
          ...order,
          subtotal: Number(order.subtotal),
          tax: Number(order.tax),
          discount: Number(order.discount),
          total: Number(order.total),
        }));

        const paidOrders = normalizedOrders.filter(order => order.status === 'PAID');
        const pendingOrders = normalizedOrders.filter(order => order.status === 'PENDING');
        const items = products.items ?? [];
        const activeProducts = items.filter(product => product.isActive !== false);
        const lowStockProducts = items.filter(product => Number(product.stock) <= 5);
        const revenue = paidOrders.reduce((sum, order) => sum + Number(order.total), 0);

        this.metrics = {
          revenue,
          totalOrders: normalizedOrders.length,
          paidOrders: paidOrders.length,
          pendingOrders: pendingOrders.length,
          totalProducts: items.length,
          activeProducts: activeProducts.length,
          lowStockProducts: lowStockProducts.length,
          avgOrderValue: normalizedOrders.length ? revenue / Math.max(paidOrders.length, 1) : 0,
        };

        this.recentOrders = normalizedOrders.slice(0, 5);
        this.lowStockProductsList = lowStockProducts.slice(0, 6);
        this.loading = false;
        this.cdr.detectChanges();
      });
    } catch {
      this.zone.run(() => {
        this.error = 'Could not load admin metrics.';
        this.loading = false;
        this.cdr.detectChanges();
      });
    } finally {
      window.clearTimeout(timeoutId);
    }
  }

  goProducts() {
    this.router.navigate(['/admin/products']);
  }

  goOrders() {
    this.router.navigate(['/admin/orders']);
  }

  orderTotal(order: Order): string {
    return Number(order.total).toFixed(2);
  }
}
