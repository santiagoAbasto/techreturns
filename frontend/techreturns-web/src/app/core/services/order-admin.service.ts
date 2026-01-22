import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Order, OrderStatus } from '../models/order.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class OrderAdminService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) { }

  // ✅ GET /orders/admin/all
  getAllOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.apiUrl}/orders/admin/all`);
  }
  getAdminOrderById(id: string): Observable<Order> {
    return this.http.get<Order>(`${this.apiUrl}/orders/${id}`);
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
    );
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

}