import {
  Component,
  inject,
  OnInit,
  ChangeDetectorRef,
} from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { OrderUserService } from '../../core/services/order-user.service';
import { Order } from '../../core/models/order.model';

@Component({
  standalone: true,
  selector: 'app-order-detail',
  imports: [CommonModule, RouterLink, DatePipe, CurrencyPipe],
  template: `
<div class="page">

  <a routerLink="/orders" class="back">← Volver a órdenes</a>

  <!-- ERROR -->
  <div *ngIf="error" class="error">
    {{ error }}
  </div>

  <!-- LOADING -->
  <div *ngIf="!order && !error">
    Cargando orden...
  </div>

  <!-- ORDEN -->
  <ng-container *ngIf="order as o">

    <div class="card">
      <h2>🧾 Orden {{ o.orderNumber }}</h2>

      <p><strong>Estado:</strong> {{ o.status }}</p>
      <p><strong>Fecha:</strong> {{ o.createdAt | date:'medium' }}</p>

      <!-- ITEMS -->
      <table class="table">
        <thead>
          <tr>
            <th>Producto</th>
            <th>Cant.</th>
            <th>Precio unit.</th>
            <th>Subtotal</th>
          </tr>
        </thead>

        <tbody>
          <tr *ngFor="let it of o.items">
            <td>{{ it.title }}</td>
            <td>{{ it.quantity }}</td>
            <td>{{ (it.subtotal / it.quantity) | currency:o.currency }}</td>
            <td>{{ it.subtotal | currency:o.currency }}</td>
          </tr>
        </tbody>
      </table>

      <!-- TOTALES -->
      <div class="totals">
        <p>Subtotal: {{ o.subtotal | currency:o.currency }}</p>
        <p>Impuestos: {{ o.tax | currency:o.currency }}</p>
        <p>Descuento: {{ o.discount | currency:o.currency }}</p>

        <p>
          Envío / manejo:
          {{
            shippingCost | currency:o.currency
          }}
        </p>

        <h3>Total: {{ o.total | currency:o.currency }}</h3>
      </div>

      <!-- DIRECCIÓN -->
      <div class="address" *ngIf="o.shippingAddress">
        <h4>📦 Dirección de envío</h4>
        <p>
          {{ o.shippingAddress.fullName }} <br />
          {{ o.shippingAddress.street }},
          {{ o.shippingAddress.city }},
          {{ o.shippingAddress.state }}
        </p>
        <p>
          {{ o.shippingAddress.country }} |
          ZIP: {{ o.shippingAddress.zip }} |
          Tel: {{ o.shippingAddress.phone }}
        </p>
      </div>

      <!-- INVOICE -->
      <button
        *ngIf="o.status === 'PAID'"
        class="btn"
        (click)="downloadInvoice()"
      >
        Descargar invoice
      </button>
    </div>

  </ng-container>

</div>
  `,
  styles: [`
    .page {
      max-width: 1000px;
      margin: 0 auto;
      padding: 24px;
    }

    .back {
      display: inline-block;
      margin-bottom: 16px;
      font-weight: 600;
    }

    .error {
      color: #b91c1c;
      margin: 12px 0;
    }

    .card {
      background: #fff;
      padding: 20px;
      border-radius: 8px;
    }

    .table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 16px;
    }

    .table th,
    .table td {
      padding: 10px;
      border-bottom: 1px solid #e5e7eb;
      text-align: left;
    }

    .table th {
      background: #f9fafb;
      font-size: 12px;
      color: #6b7280;
    }

    .totals {
      margin-top: 16px;
    }

    .address {
      margin-top: 18px;
      padding-top: 12px;
      border-top: 1px solid #e5e7eb;
    }

    .btn {
      margin-top: 16px;
      padding: 10px 16px;
      font-weight: 700;
      cursor: pointer;
    }
  `],
})
export class OrderDetailComponent implements OnInit {

  private route = inject(ActivatedRoute);
  private ordersService = inject(OrderUserService);
  private cdr = inject(ChangeDetectorRef);

  order: Order | null = null;
  error: string | null = null;

  shippingCost = 0;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');

    if (!id) {
      this.error = 'ID inválido';
      this.cdr.detectChanges();
      return;
    }

    this.ordersService.getMyOrderById(id).subscribe({
      next: (order) => {

        const subtotal = Number(order.subtotal);
        const tax = Number(order.tax);
        const discount = Number(order.discount);
        const total = Number(order.total);

        this.shippingCost = total - subtotal - tax + discount;

        this.order = {
          ...order,
          subtotal,
          tax,
          discount,
          total,
          items: order.items.map(it => ({
            ...it,
            subtotal: Number(it.subtotal),
          })),
        };

        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'No se pudo cargar la orden';
        this.cdr.detectChanges();
      },
    });
  }

  downloadInvoice(): void {
    if (!this.order) return;
    this.ordersService.downloadInvoice(this.order.id);
  }
}
