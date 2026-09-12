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
import { Product, ProductsResponse } from '../../core/models/product.model';
import { getProductMainImage } from '../../core/utils/product-image.util';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './home.scss',
})
export class Home implements OnInit {
  private cart = inject(CartService);
  private zone = inject(NgZone);
  private cdr = inject(ChangeDetectorRef);
  private route = inject(ActivatedRoute);

  products: Product[] = [];
  addedProductId: string | null = null;
  loading = true;
  error: string | null = null;
  searchQuery = '';
  selectedCategory = 'All';

  constructor(@Inject(PLATFORM_ID) private platformId: object) {
  }

  ngOnInit() {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.route.queryParamMap.subscribe((params) => {
      this.searchQuery = params.get('q')?.trim() ?? '';
      this.loadProducts();
    });
  }

  loadProducts() {
    this.loading = true;
    this.error = null;

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 5000);
    const url = new URL(`${environment.apiUrl}/products`);
    url.searchParams.set('page', '1');
    url.searchParams.set('limit', '30');

    if (this.searchQuery) {
      url.searchParams.set('q', this.searchQuery);
    }

    fetch(url.toString(), {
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
            'No pudimos cargar el catalogo publico. Verifica que el backend este respondiendo y vuelve a intentar.';
          this.loading = false;
          this.cdr.detectChanges();
        });
      })
      .finally(() => {
        window.clearTimeout(timeoutId);
      });
  }

  get filteredProducts(): Product[] {
    if (this.selectedCategory === 'All') return this.products;
    const cat = this.selectedCategory.toLowerCase();
    return this.products.filter(p =>
      (p as any).category?.toLowerCase() === cat
    );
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
