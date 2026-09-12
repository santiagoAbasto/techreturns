import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { ProductsService } from '../../../core/services/products.service';

type ImagePreview = {
  file: File;
  url: string;
  isMain: boolean;
};

@Component({
  selector: 'app-admin-products-create',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-products-create.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './admin-products-create.scss',
})
export class AdminProductsCreate {
  private productsApi = inject(ProductsService);
  private router = inject(Router);

  loading = false;
  error: string | null = null;

  /* ======================
   * FORM
   * ====================== */
  form = {
    title: '',
    description: '',
    price: 0,
    stock: 0,
    sku: '',
    isActive: true,
  };

  /* ======================
   * IMAGES
   * ====================== */
  images: ImagePreview[] = [];

  get canSubmit(): boolean {
    return !!this.form.title && !!this.form.price && !!this.form.sku && !this.loading;
  }

  get mainImageIndex(): number {
    return this.images.findIndex((image) => image.isMain);
  }

  onFilesSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) return;

    Array.from(input.files).forEach((file, index) => {
      const reader = new FileReader();
      reader.onload = () => {
        this.images.push({
          file,
          url: reader.result as string,
          isMain: this.images.length === 0 && index === 0,
        });
      };
      reader.readAsDataURL(file);
    });

    input.value = '';
  }

  setMain(index: number) {
    this.images = this.images.map((img, i) => ({
      ...img,
      isMain: i === index,
    }));
  }

  removeImage(index: number) {
    this.images.splice(index, 1);

    // asegurar que siempre haya una principal
    if (this.images.length && !this.images.some(i => i.isMain)) {
      this.images[0].isMain = true;
    }
  }

  /* ======================
   * SUBMIT
   * ====================== */
  submit() {
    this.error = null;

    if (!this.form.title || !this.form.price || !this.form.sku) {
      this.error = 'Título, precio y SKU son obligatorios';
      return;
    }

    this.loading = true;

    this.productsApi
      .createProduct({
        title: this.form.title,
        description: this.form.description,
        price: Number(this.form.price),
        stock: Number(this.form.stock),
        sku: this.form.sku,
        isActive: this.form.isActive,
      })
      .subscribe({
        next: product => {
          // subir imágenes una por una
          const uploads = this.images.map(img =>
            this.productsApi.uploadImage(product.id, img.file),
          );

          if (uploads.length === 0) {
            this.router.navigateByUrl('/admin/products');
            return;
          }

          let completed = 0;

          uploads.forEach(obs =>
            obs.subscribe({
              next: () => {
                completed++;
                if (completed === uploads.length) {
                  this.router.navigateByUrl('/admin/products');
                }
              },
              error: () => {
                this.error = 'Error subiendo imágenes';
                this.loading = false;
              },
            }),
          );
        },
        error: () => {
          this.error = 'No se pudo crear el producto';
          this.loading = false;
        },
      });
  }

  cancel() {
    this.router.navigateByUrl('/admin/products');
  }
}
