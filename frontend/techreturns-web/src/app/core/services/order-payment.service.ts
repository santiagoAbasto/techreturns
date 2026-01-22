import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Order } from '../models/order.model';

/* =========================
   TIPOS
========================= */
export type CreateOrderPayload = {
  items: {
    productId: string;
    quantity: number;
  }[];
  address: {
    fullName: string;
    phone: string;
    street: string;
    extra?: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
  totals?: {
    subtotal: number;
    tax: number;
    shipping: number;
    total: number;
  };
  couponCode?: string;
};

@Injectable({
  providedIn: 'root',
})
export class OrderPaymentService {
  private readonly apiUrl = environment.apiUrl; // ej: http://localhost:3000

  constructor(private http: HttpClient) { }

  /* =====================================================
     CREAR ORDEN (PRE-CHECKOUT)
     POST /orders
  ===================================================== */
  createOrder(payload: CreateOrderPayload): Observable<Order> {
    return this.http.post<Order>(
      `${this.apiUrl}/orders`,
      payload,
    );
  }

  /* =====================================================
     STRIPE CHECKOUT SESSION
     POST /orders/:id/checkout
     👉 Devuelve { url }
  ===================================================== */
  createCheckoutSession(orderId: string): Observable<{ url: string }> {
    return this.http.post<{ url: string }>(
      `${this.apiUrl}/orders/${orderId}/checkout`,
      {},
    );
  }

  /* =====================================================
     SUCCESS PAGE
     Resolver session_id -> Order
     GET /orders/by-session/:sessionId
  ===================================================== */
  getOrderBySession(sessionId: string): Observable<Order> {
    return this.http.get<Order>(
      `${this.apiUrl}/orders/by-session/${sessionId}`,
    );
  }
}
