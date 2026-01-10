import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';
import { ProductsResponse } from '../models/product.model';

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

  constructor(private http: HttpClient) {}

  getProducts(query: ProductsQuery = {}): Observable<ProductsResponse> {
    let params = new HttpParams();

    if (query.q) params = params.set('q', query.q);
    if (query.page) params = params.set('page', query.page);
    if (query.limit) params = params.set('limit', query.limit);
    if (query.minPrice !== undefined)
      params = params.set('minPrice', query.minPrice);
    if (query.maxPrice !== undefined)
      params = params.set('maxPrice', query.maxPrice);

    return this.http.get<ProductsResponse>(this.apiUrl, { params });
  }
}