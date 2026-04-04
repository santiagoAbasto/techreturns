import {
  ChangeDetectorRef,
  Component,
  inject,
  Inject,
  NgZone,
  OnInit,
  PLATFORM_ID,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartService } from '../../core/cart/cart.service';
import { Product, ProductsResponse } from '../../core/models/product.model';
import { getProductMainImage } from '../../core/utils/product-image.util';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home implements OnInit {
  private cart = inject(CartService);
  private zone = inject(NgZone);
  private cdr = inject(ChangeDetectorRef);

  products: Product[] = [];
  addedProductId: string | null = null;
  loading = true;
  error: string | null = null;
  private hasRequestedProducts = false;

  constructor(@Inject(PLATFORM_ID) private platformId: object) {
    if (isPlatformBrowser(this.platformId)) {
      queueMicrotask(() => {
        if (!this.hasRequestedProducts) {
          this.loadProducts();
        }
      });
    }
  }

  ngOnInit() {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    if (!this.hasRequestedProducts) {
      this.loadProducts();
    }
  }

  loadProducts() {
    this.hasRequestedProducts = true;
    this.loading = true;
    this.error = null;

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 5000);

    fetch(`${environment.apiUrl}/products?page=1&limit=12`, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
      },
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        return (await response.json()) as ProductsResponse;
      })
      .then((res) => {
        this.zone.run(() => {
          this.products = res.items ?? [];
          this.loading = false;
          this.cdr.detectChanges();
        });
      })
      .catch(() => {
        this.zone.run(() => {
          this.products = [];
          this.error =
            'No pudimos cargar el catalogo publico. Verifica que el backend este respondiendo en http://localhost:3000.';
          this.loading = false;
          this.cdr.detectChanges();
        });
      })
      .finally(() => {
        window.clearTimeout(timeoutId);
      });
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

    this.addedProductId = p.id;
    setTimeout(() => {
      if (this.addedProductId === p.id) {
        this.addedProductId = null;
      }
    }, 1800);
  }
}
