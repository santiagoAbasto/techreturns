import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class OrdersService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000';

  createOrder(payload: {
    items: { productId: string; quantity: number }[];
  }): Observable<any> {
    return this.http.post(`${this.apiUrl}/orders`, payload);
  }
}
