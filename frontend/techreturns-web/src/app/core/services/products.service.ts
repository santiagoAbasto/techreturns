import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError, throwError, timeout } from 'rxjs';

import { environment } from '../../../environments/environment';
import {
  Product,
  ProductsResponse,
  ProductImage,
} from '../models/product.model';

/* =========================
   TIPOS
========================= */
export type ProductsQuery = {
  q?: string;
  page?: number;
  limit?: number;
  minPrice?: number;
  maxPrice?: number;
};

@Injectable({ providedIn: 'root' })
export class ProductsService {
  private readonly apiUrl = `${environment.apiUrl}/products`;
  private readonly requestTimeoutMs = 5000;

  constructor(private http: HttpClient) {}

  /* =========================
     CATÁLOGO PÚBLICO
     (solo productos activos)
  ========================= */
  getProducts(query: ProductsQuery = {}): Observable<ProductsResponse> {
    let params = new HttpParams();

    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params = params.set(key, value);
      }
    });

    return this.http
      .get<ProductsResponse>(this.apiUrl, { params })
      .pipe(this.withTimeout());
  }

  /* =========================
     ADMIN — LISTADO COMPLETO
     (activos + inactivos)
  ========================= */
  getAdminProducts(query: ProductsQuery = {}): Observable<ProductsResponse> {
    let params = new HttpParams();

    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params = params.set(key, value);
      }
    });

    return this.http
      .get<ProductsResponse>(`${this.apiUrl}/admin`, { params })
      .pipe(this.withTimeout());
  }

  /* =========================
     DETALLE DE PRODUCTO
  ========================= */
  getById(id: string): Observable<Product> {
    return this.http
      .get<Product>(`${this.apiUrl}/${id}`)
      .pipe(this.withTimeout());
  }

  /* =========================
     ADMIN — CREAR PRODUCTO
  ========================= */
  createProduct(data: Partial<Product>): Observable<Product> {
    return this.http
      .post<Product>(this.apiUrl, data)
      .pipe(this.withTimeout());
  }

  /* =========================
     ADMIN — ACTUALIZAR PRODUCTO
  ========================= */
  updateProduct(
    id: string,
    data: Partial<Product>,
  ): Observable<Product> {
    return this.http
      .patch<Product>(`${this.apiUrl}/${id}`, data)
      .pipe(this.withTimeout());
  }

  /* =========================
     ADMIN — TOGGLE ACTIVO / INACTIVO
  ========================= */
  toggleActive(id: string): Observable<Product> {
    return this.http
      .patch<Product>(`${this.apiUrl}/${id}/toggle`, {})
      .pipe(this.withTimeout());
  }

  /* =========================
     ADMIN — SUBIR IMÁGENES
  ========================= */
  uploadImage(
    productId: string,
    file: File,
  ): Observable<ProductImage> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http
      .post<ProductImage>(`${this.apiUrl}/${productId}/images`, formData)
      .pipe(this.withTimeout());
  }

  private withTimeout<T>() {
    return (source: Observable<T>) =>
      source.pipe(
        timeout(this.requestTimeoutMs),
        catchError((error) => throwError(() => error)),
      );
  }
}
