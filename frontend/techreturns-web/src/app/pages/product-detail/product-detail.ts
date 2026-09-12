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
import { ActivatedRoute, RouterLink } from '@angular/router';

import { CartService } from '../../core/cart/cart.service';
import { Product } from '../../core/models/product.model';
import { getProductMainImage } from '../../core/utils/product-image.util';
import { environment } from '../../../environments/environment';

@Component({
  standalone: true,
  selector: 'app-product-detail',
  imports: [CommonModule, RouterLink],
  templateUrl: './product-detail.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './product-detail.scss',
})
export class ProductDetail implements OnInit {
  private route = inject(ActivatedRoute);
  private cart = inject(CartService);
  private zone = inject(NgZone);
  private cdr = inject(ChangeDetectorRef);

  loading = true;
  error: string | null = null;
  added = false;
  quantity = 1;

  product: Product | null = null;
  selectedImage: string | null = null;
  private hasRequestedProduct = false;

  constructor(@Inject(PLATFORM_ID) private platformId: object) {
    if (isPlatformBrowser(this.platformId)) {
      queueMicrotask(() => {
        const id = this.route.snapshot.paramMap.get('id');
        if (id && !this.hasRequestedProduct) {
          this.loadProduct(id);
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
      this.error = 'Producto no encontrado';
      this.loading = false;
      return;
    }

    if (!this.hasRequestedProduct) {
      this.loadProduct(id);
    }
  }

  private loadProduct(id: string) {
    this.hasRequestedProduct = true;
    this.loading = true;
    this.error = null;

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 5000);

    fetch(`${environment.apiUrl}/products/${id}`, {
        signal: controller.signal,
        headers: {
          Accept: 'application/json',
        },
      })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        return (await response.json()) as Product;
      })
      .then((res) => {
        this.zone.run(() => {
          this.product = res;
          this.selectedImage =
            this.productImage(res.images?.find(i => i.isMain)?.url) ||
            this.productImage(res.images?.[0]?.url) ||
            getProductMainImage(res);
          this.loading = false;
          this.cdr.detectChanges();
        });
      })
      .catch(() => {
        this.zone.run(() => {
          this.error = 'Error al cargar el producto';
          this.loading = false;
          this.cdr.detectChanges();
        });
      })
      .finally(() => {
        window.clearTimeout(timeoutId);
      });
  }

  selectImage(url: string) {
    this.selectedImage = this.productImage(url);
  }

  productImage(url?: string | null): string | null {
    if (!url) return null;

    if (url.startsWith('http')) {
      return url;
    }

    return `${environment.apiUrl}${url}`;
  }

  addToCart() {
    if (!this.product) return;

    this.cart.add({
      productId: this.product.id,
      title: this.product.title,
      price: Number(this.product.price),
      stock: Number(this.product.stock),
      imageUrl: getProductMainImage(this.product),
    });

    this.added = true;
    setTimeout(() => {
      this.added = false;
    }, 1800);
  }

  increment() {
    if (this.product && this.quantity < this.product.stock) {
      this.quantity++;
    }
  }

  decrement() {
    if (this.quantity > 1) {
      this.quantity--;
    }
  }

  hasFreeShipping(): boolean {
    if (!this.product) return false;
    return Number(this.product.price) >= 200;
  }
}
