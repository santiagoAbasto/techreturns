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
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { Product } from '../../../core/models/product.model';
import { ProductsService } from '../../../core/services/products.service';
import { environment } from '../../../../environments/environment';

@Component({
  standalone: true,
  selector: 'app-admin-product-edit',
  imports: [CommonModule, FormsModule],
  template: `
    <section class="editor-shell">
      <section class="hero-card">
        <div>
          <span class="section-label">Catalog editing</span>
          <h1>Edit product</h1>
          <p>Update pricing, stock, SKU and listing copy without leaving the admin workflow.</p>
        </div>

        <button class="btn-outline" type="button" (click)="cancel()">Back to catalog</button>
      </section>

      <div class="state-card" *ngIf="loading">Loading product...</div>
      <div class="state-card error" *ngIf="error">{{ error }}</div>

      <section class="grid" *ngIf="product && !loading">
        <section class="card main-card">
          <div class="card-head">
            <div>
              <span class="section-label">Listing details</span>
              <h2>{{ product.title }}</h2>
            </div>
          </div>

          <label>Title</label>
          <input [(ngModel)]="product.title" name="title" />

          <label>SKU</label>
          <input [(ngModel)]="product.sku" name="sku" />

          <div class="row">
            <div>
              <label>Price</label>
              <input type="number" [(ngModel)]="product.price" name="price" />
            </div>

            <div>
              <label>Stock</label>
              <input type="number" [(ngModel)]="product.stock" name="stock" />
            </div>
          </div>

          <label>Description</label>
          <textarea [(ngModel)]="product.description" name="description" rows="6"></textarea>

          <label class="toggle-row">
            <input type="checkbox" [(ngModel)]="product.isActive" name="isActive" />
            <span>Keep this product active on the storefront</span>
          </label>
        </section>

        <aside class="side-column">
          <section class="card summary-card">
            <span class="section-label">Snapshot</span>
            <h2>Current state</h2>

            <div class="preview">
              <span class="label">Status</span>
              <strong>{{ product.isActive ? 'Active listing' : 'Inactive listing' }}</strong>
            </div>

            <div class="preview">
              <span class="label">Stock</span>
              <strong>{{ product.stock }} units</strong>
            </div>

            <div class="preview">
              <span class="label">Price</span>
              <strong>\${{ Number(product.price).toFixed(2) }}</strong>
            </div>
          </section>

          <div class="actions">
            <button class="btn" type="button" (click)="save()" [disabled]="saving">
              {{ saving ? 'Saving...' : 'Save changes' }}
            </button>

            <button class="btn-outline" type="button" (click)="images(product.id)" [disabled]="saving">
              Manage images
            </button>
          </div>
        </aside>
      </section>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  styles: [`
    .editor-shell {
      display: grid;
      gap: 20px;
    }

    .hero-card,
    .card,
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

    .hero-card h1,
    .card-head h2,
    .summary-card h2 {
      margin: 10px 0 0;
      font-size: 30px;
      line-height: 1;
      letter-spacing: -0.04em;
      color: #111827;
    }

    .hero-card p {
      margin: 8px 0 0;
      color: #5b6470;
      line-height: 1.6;
      max-width: 58ch;
    }

    .grid {
      display: grid;
      grid-template-columns: minmax(0, 1.35fr) minmax(300px, 0.65fr);
      gap: 18px;
    }

    .main-card,
    .summary-card,
    .side-column,
    .actions {
      display: grid;
      gap: 12px;
    }

    .card {
      padding: 22px;
    }

    .row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }

    label {
      font-size: 13px;
      font-weight: 800;
      color: #111827;
    }

    input,
    textarea {
      width: 100%;
      box-sizing: border-box;
      padding: 12px 14px;
      border-radius: 14px;
      border: 1px solid #cfd8df;
      background: #fff;
      color: #111827;
      font-size: 14px;
    }

    textarea {
      resize: vertical;
    }

    .toggle-row {
      display: flex;
      align-items: center;
      gap: 10px;
      font-weight: 700;
      color: #5b6470;
    }

    .toggle-row input {
      width: auto;
      margin: 0;
    }

    .preview {
      display: grid;
      gap: 6px;
      padding: 8px 0;
    }

    .preview strong {
      font-size: 18px;
      color: #111827;
    }

    .btn,
    .btn-outline {
      min-height: 42px;
      padding: 0 16px;
      border-radius: 999px;
      font-weight: 800;
      cursor: pointer;
    }

    .btn {
      border: 1px solid #f0c14b;
      background: #ffd814;
      color: #111;
    }

    .btn-outline {
      border: 1px solid #cfd8df;
      background: #fff;
      color: #111827;
    }

    .state-card {
      padding: 20px;
      color: #5b6470;
    }

    .state-card.error {
      color: #b12704;
    }

    @media (max-width: 980px) {
      .grid {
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
      .card {
        padding: 16px;
      }

      .row {
        grid-template-columns: 1fr;
      }

      .actions {
        grid-template-columns: 1fr;
      }
    }
  `],
})
export class AdminProductsEdit implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private productsService = inject(ProductsService);
  private zone = inject(NgZone);
  private cdr = inject(ChangeDetectorRef);

  product!: Product;
  loading = true;
  saving = false;
  error: string | null = null;
  private hasRequested = false;

  constructor(@Inject(PLATFORM_ID) private platformId: object) {
    if (isPlatformBrowser(this.platformId)) {
      queueMicrotask(() => {
        const id = this.route.snapshot.paramMap.get('id');
        if (id && !this.hasRequested) {
          this.load(id);
        }
      });
    }
  }

  ngOnInit() {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.error = 'Invalid product id.';
      this.loading = false;
      return;
    }

    if (!this.hasRequested) {
      this.load(id);
    }
  }

  async load(id: string) {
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
      const response = await fetch(`${environment.apiUrl}/products/${id}`, {
        signal: controller.signal,
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed admin product request');
      }

      const product = await response.json() as Product;
      this.zone.run(() => {
        this.product = product;
        this.loading = false;
        this.cdr.detectChanges();
      });
    } catch {
      this.zone.run(() => {
        this.error = 'Could not load product.';
        this.loading = false;
        this.cdr.detectChanges();
      });
    } finally {
      window.clearTimeout(timeoutId);
    }
  }

  save() {
    if (!this.product) return;

    this.saving = true;
    this.error = null;

    this.productsService.updateProduct(this.product.id, this.product)
      .subscribe({
        next: () => this.router.navigate(['/admin/products']),
        error: () => {
          this.error = 'Could not save product changes.';
          this.saving = false;
        },
      });
  }

  images(id: string) {
    this.router.navigate(['/admin/products', id, 'images']);
  }

  cancel() {
    this.router.navigate(['/admin/products']);
  }

  protected readonly Number = Number;
}
