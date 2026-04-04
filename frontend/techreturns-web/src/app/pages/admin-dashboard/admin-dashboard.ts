import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';

import { ProductsService } from '../../core/services/products.service';
import { OrderAdminService } from '../../core/services/order-admin.service';
import { Product } from '../../core/models/product.model';
import { Order } from '../../core/models/order.model';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-dashboard.html',
  styleUrls: ['./admin-dashboard.scss'],
})
export class AdminDashboard implements OnInit {
  private router = inject(Router);
  private productsApi = inject(ProductsService);
  private ordersApi = inject(OrderAdminService);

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

  ngOnInit() {
    forkJoin({
      products: this.productsApi.getAdminProducts({ page: 1, limit: 200 }),
      orders: this.ordersApi.getAllOrders(),
    }).subscribe({
      next: ({ products, orders }) => {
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
      },
      error: () => {
        this.error = 'Could not load admin metrics.';
        this.loading = false;
      },
    });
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
