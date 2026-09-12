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
import { CommonModule, CurrencyPipe, isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';

import { Product } from '../../core/models/product.model';
import { ProductsService } from '../../core/services/products.service';
import { environment } from '../../../environments/environment';

@Component({
  standalone: true,
  selector: 'app-admin-products',
  imports: [CommonModule, CurrencyPipe],
  template: `
    <section class="admin-products">
      <section class="hero-card">
        <div>
          <span class="section-label">Catalog operations</span>
          <h1>Manage products</h1>
          <p>
            Review active listings, spot low-stock items and keep the public
            catalog ready for shoppers.
          </p>
        </div>

        <div class="hero-actions">
          <button class="btn-primary" type="button" (click)="goCreate()">New product</button>
          <button class="btn-secondary" type="button" (click)="load()">Refresh</button>
        </div>
      </section>

      <section class="metrics-grid" *ngIf="!loading && !error">
        <article class="metric-card emphasis">
          <span class="label">Total products</span>
          <strong>{{ products.length }}</strong>
          <small>Visible and hidden listings combined</small>
        </article>

        <article class="metric-card">
          <span class="label">Active</span>
          <strong>{{ activeProducts }}</strong>
          <small>Currently available on storefront</small>
        </article>

        <article class="metric-card warning">
          <span class="label">Low stock</span>
          <strong>{{ lowStockProducts }}</strong>
          <small>Five units or fewer</small>
        </article>
      </section>

      <div class="state-card" *ngIf="loading">Loading catalog...</div>
      <div class="state-card error" *ngIf="error">{{ error }}</div>

      <section class="state-card" *ngIf="!loading && !error && products.length === 0">
        <strong>No products yet.</strong>
        <span>Create your first listing to populate the public catalog.</span>
      </section>

      <section class="catalog-table" *ngIf="!loading && !error && products.length > 0">
        <div class="table-head">
          <div>
            <span class="section-label">Inventory</span>
            <h2>Product list</h2>
          </div>
        </div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              <tr *ngFor="let product of products">
                <td>
                  <strong>{{ product.title }}</strong>
                  <span>SKU {{ product.sku }}</span>
                </td>
                <td>{{ product.price | currency:'USD' }}</td>
                <td>
                  <span class="stock-pill" [class.low]="Number(product.stock) <= 5">
                    {{ product.stock }} units
                  </span>
                </td>
                <td>
                  <span class="status-pill" [class.inactive]="!product.isActive">
                    {{ product.isActive ? 'Active' : 'Inactive' }}
                  </span>
                </td>
                <td>
                  <div class="actions">
                    <button class="action-btn" type="button" (click)="toggle(product)">
                      {{ product.isActive ? 'Hide' : 'Activate' }}
                    </button>
                    <button class="action-btn" type="button" (click)="edit(product.id)">Edit</button>
                    <button class="action-btn" type="button" (click)="images(product.id)">Images</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  styles: [`
    .admin-products {
      display: grid;
      gap: 20px;
    }

    .hero-card,
    .metric-card,
    .catalog-table,
    .state-card {
      background: #fff;
      border: 1px solid #dde5ea;
      border-radius: 20px;
      box-shadow: 0 10px 28px rgba(15, 23, 42, 0.08);
    }

    .hero-card {
      display: flex;
      justify-content: space-between;
      gap: 18px;
      align-items: end;
      padding: 24px;
    }

    .section-label,
    .label {
      display: inline-flex;
      font-size: 12px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #546170;
    }

    .hero-card h1 {
      margin: 10px 0 8px;
      font-size: 34px;
      line-height: 1;
      letter-spacing: -0.04em;
      color: #111827;
    }

    .hero-card p {
      margin: 0;
      max-width: 58ch;
      color: #5b6470;
      line-height: 1.6;
    }

    .hero-actions,
    .actions {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }

    .btn-primary,
    .btn-secondary,
    .action-btn {
      min-height: 42px;
      padding: 0 16px;
      border-radius: 999px;
      font-weight: 800;
      cursor: pointer;
    }

    .btn-primary {
      border: 1px solid #f0c14b;
      background: #ffd814;
      color: #111;
    }

    .btn-secondary,
    .action-btn {
      border: 1px solid #cfd8df;
      background: #fff;
      color: #111827;
    }

    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 16px;
    }

    .metric-card {
      padding: 20px;
      display: grid;
      gap: 10px;
    }

    .metric-card strong {
      font-size: 34px;
      line-height: 1;
      letter-spacing: -0.04em;
    }

    .metric-card small {
      color: #5b6470;
    }

    .metric-card.emphasis {
      background: linear-gradient(135deg, #131921 0%, #232f3e 100%);
      color: #fff;
    }

    .metric-card.emphasis .label,
    .metric-card.emphasis small {
      color: #d7e2ea;
    }

    .metric-card.warning {
      background: linear-gradient(135deg, #fff8e1 0%, #ffffff 100%);
    }

    .state-card {
      padding: 20px;
      color: #5b6470;
      display: grid;
      gap: 8px;
    }

    .state-card.error {
      color: #b12704;
    }

    .catalog-table {
      padding: 20px;
    }

    .table-head h2 {
      margin: 8px 0 0;
      font-size: 24px;
      line-height: 1.1;
    }

    .table-wrap {
      overflow: auto;
      margin-top: 16px;
    }

    table {
      width: 100%;
      border-collapse: collapse;
    }

    th,
    td {
      padding: 14px 0;
      border-bottom: 1px solid #edf1f3;
      text-align: left;
      vertical-align: middle;
    }

    td strong {
      display: block;
      color: #111827;
    }

    td span {
      color: #5b6470;
    }

    .stock-pill,
    .status-pill {
      display: inline-flex;
      align-items: center;
      min-height: 30px;
      padding: 0 10px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 800;
    }

    .stock-pill {
      background: #edf8f4;
      color: #166534;
    }

    .stock-pill.low {
      background: #fff2cf;
      color: #8a5a00;
    }

    .status-pill {
      background: #e7f4ee;
      color: #166534;
    }

    .status-pill.inactive {
      background: #fee2e2;
      color: #991b1b;
    }

    @media (max-width: 980px) {
      .metrics-grid {
        grid-template-columns: 1fr;
      }
    }

    @media (max-width: 860px) {
      .hero-card {
        flex-direction: column;
        align-items: start;
      }
    }

    @media (max-width: 640px) {
      .hero-card,
      .metric-card,
      .catalog-table {
        padding: 16px;
      }
    }
  `],
})
export class AdminProducts implements OnInit {
  private productsService = inject(ProductsService);
  private router = inject(Router);
  private zone = inject(NgZone);
  private cdr = inject(ChangeDetectorRef);

  products: Product[] = [];
  loading = true;
  error: string | null = null;
  private hasRequested = false;

  constructor(@Inject(PLATFORM_ID) private platformId: object) {
    if (isPlatformBrowser(this.platformId)) {
      queueMicrotask(() => {
        if (!this.hasRequested) {
          this.load();
        }
      });
    }
  }

  get activeProducts(): number {
    return this.products.filter((product) => product.isActive !== false).length;
  }

  get lowStockProducts(): number {
    return this.products.filter((product) => Number(product.stock) <= 5).length;
  }

  ngOnInit() {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    if (!this.hasRequested) {
      this.load();
    }
  }

  async load() {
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
      const response = await fetch(`${environment.apiUrl}/products/admin?page=1&limit=200`, {
        signal: controller.signal,
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed admin products request');
      }

      const res = await response.json() as { items?: Product[] };

      this.zone.run(() => {
        this.products = res.items ?? [];
        this.loading = false;
        this.cdr.detectChanges();
      });
    } catch {
      this.zone.run(() => {
        this.products = [];
        this.error = 'Could not load catalog data.';
        this.loading = false;
        this.cdr.detectChanges();
      });
    } finally {
      window.clearTimeout(timeoutId);
    }
  }

  toggle(product: Product) {
    this.productsService.toggleActive(product.id).subscribe({
      next: () => this.load(),
      error: () => {
        this.error = 'Could not update product status.';
      },
    });
  }

  goCreate() {
    this.router.navigate(['/admin/products/new']);
  }

  edit(id: string) {
    this.router.navigate(['/admin/products', id, 'edit']);
  }

  images(id: string) {
    this.router.navigate(['/admin/products', id, 'images']);
  }

  protected readonly Number = Number;
}
