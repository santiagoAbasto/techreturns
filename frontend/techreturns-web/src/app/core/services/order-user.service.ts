import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, timeout } from 'rxjs';
import { Order } from '../models/order.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class OrderUserService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) { }

  getMyOrders(): Observable<Order[]> {
    return this.http
      .get<Order[]>(`${this.apiUrl}/orders`)
      .pipe(timeout(8000));
  }

  getMyOrderById(id: string): Observable<Order> {
    return this.http
      .get<Order>(`${this.apiUrl}/orders/${id}`)
      .pipe(timeout(8000));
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
      error: () => undefined,
    });
  }

}
