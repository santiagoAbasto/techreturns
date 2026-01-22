import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Order } from '../models/order.model';

@Injectable({ providedIn: 'root' })
export class OrderUserService {
  private apiUrl = 'http://localhost:3000';

  constructor(private http: HttpClient) { }

  getMyOrders(): Observable<Order[]> {
    console.log('[OrderUserService] GET /orders');

    return this.http
      .get<Order[]>(`${this.apiUrl}/orders`)
      .pipe(
        tap({
          next: (res) =>
            console.log('[OrderUserService] /orders RESPONSE:', res),
          error: (err) =>
            console.error('[OrderUserService] /orders ERROR:', err),
        })
      );
  }

  getMyOrderById(id: string): Observable<Order> {
    console.log('[OrderUserService] GET /orders/:id →', id);

    return this.http
      .get<Order>(`${this.apiUrl}/orders/${id}`)
      .pipe(
        tap({
          next: (res) =>
            console.log('[OrderUserService] /orders/:id RESPONSE:', res),
          error: (err) =>
            console.error('[OrderUserService] /orders/:id ERROR:', err),
        })
      );
  }

  downloadInvoice(orderId: string): void {
    this.http.get(
      `${this.apiUrl}/orders/${orderId}/invoice`,
      {
        responseType: 'blob',
      }
    ).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        window.open(url, '_blank');
      },
      error: (err) => {
        console.error('[OrderUserService] INVOICE ERROR:', err);
      },
    });
  }

}
