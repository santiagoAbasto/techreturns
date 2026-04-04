import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { Product } from '../../../core/models/product.model';
import { ProductsService } from '../../../core/services/products.service';

@Component({
  standalone: true,
  selector: 'app-admin-product-edit',
  imports: [CommonModule, FormsModule],
  template: `
  <div class="page" *ngIf="product">
    <h1>✏️ Editar producto</h1>

    <form (ngSubmit)="save()">
      <input [(ngModel)]="product.title" name="title" />
      <input [(ngModel)]="product.sku" name="sku" />
      <input type="number" [(ngModel)]="product.price" name="price" />
      <input type="number" [(ngModel)]="product.stock" name="stock" />
      <textarea [(ngModel)]="product.description" name="description"></textarea>

      <button type="submit">Guardar</button>
    </form>
  </div>
  `,
})
export class AdminProductsEdit implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private productsService = inject(ProductsService);

  product!: Product;

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.productsService.getById(id).subscribe(p => this.product = p);
  }

  save() {
    this.productsService.updateProduct(this.product.id, this.product)
      .subscribe(() => this.router.navigate(['/admin/products']));
  }
}
