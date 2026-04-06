import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, throwError, timeout } from 'rxjs';
import { Order, OrderStatus } from '../models/order.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class OrderAdminService {
  private apiUrl = environment.apiUrl;
  private readonly requestTimeoutMs = 5000;

  constructor(private http: HttpClient) { }

  // ✅ GET /orders/admin/all
  getAllOrders(): Observable<Order[]> {
    return this.http
      .get<Order[]>(`${this.apiUrl}/orders/admin/all`)
      .pipe(this.withTimeout());
  }
  getAdminOrderById(id: string): Observable<Order> {
    return this.http
      .get<Order>(`${this.apiUrl}/orders/${id}`)
      .pipe(this.withTimeout());
  }
  // ❌ NO EXISTE EN BACKEND → NO USAR
  // getAdminOrderById(id: string)

  // ✅ PATCH /orders/admin/:id/status
  updateOrderStatus(
    orderId: string,
    status: OrderStatus
  ): Observable<Order> {
    return this.http.patch<Order>(
      `${this.apiUrl}/orders/admin/${orderId}/status`,
      { status }
    ).pipe(this.withTimeout());
  }

  // ✅ Invoice es común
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
        console.error('[OrderAdminService] INVOICE ERROR:', err);
      },
    });
  }

  private withTimeout<T>() {
    return (source: Observable<T>) =>
      source.pipe(
        timeout(this.requestTimeoutMs),
        catchError((error) => throwError(() => error)),
      );
  }
}
