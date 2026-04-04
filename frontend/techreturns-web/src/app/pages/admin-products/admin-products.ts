import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { Product } from '../../core/models/product.model';
import { ProductsService } from '../../core/services/products.service';

@Component({
  standalone: true,
  selector: 'app-admin-products',
  imports: [CommonModule],
  template: `
  <div class="page">
    <div class="header">
      <h1>📦 Productos</h1>
      <button (click)="goCreate()">➕ Nuevo producto</button>
    </div>

    <p style="color:blue">
      Productos en array: {{ products.length }}
    </p>

    <table *ngIf="products.length > 0">
      <thead>
        <tr>
          <th>Título</th>
          <th>SKU</th>
          <th>Precio</th>
          <th>Stock</th>
          <th>Estado</th>
          <th>Acciones</th>
        </tr>
      </thead>

      <tbody>
        <tr *ngFor="let p of products">
          <td>{{ p.title }}</td>
          <td>{{ p.sku }}</td>
          <td>$ {{ p.price }}</td>
          <td>{{ p.stock }}</td>
          <td>
            <span [style.color]="p.isActive ? 'green' : 'red'">
              {{ p.isActive ? 'Activo' : 'Inactivo' }}
            </span>
          </td>
          <td>
            <button (click)="toggle(p)">🔁</button>
            <button (click)="edit(p.id)">✏️</button>
            <button (click)="images(p.id)">🖼️</button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
  `,
})
export class AdminProducts implements OnInit {
  products: Product[] = [];

  constructor(
    private productsService: ProductsService,
    private router: Router,
    private cdr: ChangeDetectorRef, // 🔥 CLAVE
  ) {
    console.log('[AdminProducts] constructor ejecutado');
  }

  ngOnInit() {
    console.log('[AdminProducts] ngOnInit ejecutado');
    this.load();
  }

  load() {
    console.log('[AdminProducts] load() llamado');

    this.productsService.getAdminProducts().subscribe({
      next: res => {
        console.log('[AdminProducts] RESPUESTA:', res.items);

        this.products = [...res.items]; // fuerza referencia nueva
        this.cdr.detectChanges();        // 🔥 FUERZA RENDER

        console.log('[AdminProducts] products length:', this.products.length);
      },
      error: err => console.error(err),
    });
  }

  toggle(p: Product) {
    this.productsService.toggleActive(p.id).subscribe(() => this.load());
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
}
