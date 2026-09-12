import { Component, inject, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';

import { Product } from '../../../core/models/product.model';
import { ProductsService } from '../../../core/services/products.service';

@Component({
  standalone: true,
  selector: 'app-admin-product-images',
  imports: [CommonModule],
  template: `
  <div class="page" *ngIf="product">
    <h1>🖼️ Imágenes</h1>

    <div class="images">
      <img *ngFor="let img of product.images" [src]="img.url" />
    </div>

    <input type="file" (change)="upload($event)" />
  </div>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  styles: [`
    .images { display:flex; gap:12px; margin-bottom:12px; }
    img { width:120px; border-radius:6px; }
  `],
})
export class AdminProductsImages implements OnInit {
  private route = inject(ActivatedRoute);
  private productsService = inject(ProductsService);

  product!: Product;

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.productsService.getById(id).subscribe(p => this.product = p);
  }

  upload(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    this.productsService.uploadImage(this.product.id, file).subscribe(() => {
      this.ngOnInit();
    });
  }
}
