import {
  Component,
  inject,
  OnInit,
  ChangeDetectorRef,
} from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { OrderUserService } from '../../core/services/order-user.service';
import { Order } from '../../core/models/order.model';

@Component({
  standalone: true,
  selector: 'app-orders',
  imports: [CommonModule, RouterLink, DatePipe, CurrencyPipe],
  template: `
<div class="page">

  <h1>🧾 Mis Órdenes</h1>

  <!-- ERROR -->
  <div *ngIf="error" class="error">
    {{ error }}
  </div>

  <!-- LOADING -->
  <div *ngIf="!orders && !error">
    Cargando órdenes...
  </div>

  <!-- EMPTY -->
  <p *ngIf="orders?.length === 0">
    No tienes órdenes registradas.
  </p>

  <!-- TABLE -->
  <table *ngIf="orders && orders.length > 0" class="table">
    <thead>
      <tr>
        <th>Orden</th>
        <th>Fecha</th>
        <th>Estado</th>
        <th>Total</th>
        <th></th>
      </tr>
    </thead>

    <tbody>
      <tr *ngFor="let o of orders">
        <td class="mono">{{ o.orderNumber }}</td>

        <td>{{ o.createdAt | date:'mediumDate' }}</td>

        <td>
          <span class="status" [class]="o.status.toLowerCase()">
            {{ o.status }}
          </span>
        </td>

        <td>
          {{ o.total | currency:o.currency }}
        </td>

        <td>
          <a
            class="link"
            [routerLink]="['/orders', o.id]"
          >
            Ver detalle →
          </a>
        </td>
      </tr>
    </tbody>
  </table>

</div>
  `,
  styles: [`
    .page {
      max-width: 1000px;
      margin: 0 auto;
      padding: 24px;
    }

    h1 {
      font-size: 26px;
      font-weight: 800;
      margin-bottom: 18px;
    }

    .table {
      width: 100%;
      border-collapse: collapse;
    }

    .table th,
    .table td {
      border-bottom: 1px solid #e5e7eb;
      padding: 10px;
      text-align: left;
    }

    .table th {
      font-size: 12px;
      color: #6b7280;
      background: #f9fafb;
    }

    .mono {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 13px;
    }

    .status {
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
    }

    .pending {
      background: #fef3c7;
      color: #92400e;
    }

    .paid {
      background: #dcfce7;
      color: #166534;
    }

    .cancelled {
      background: #fee2e2;
      color: #991b1b;
    }

    .refunded {
      background: #e0e7ff;
      color: #3730a3;
    }

    .link {
      font-weight: 700;
      color: #111827;
      text-decoration: none;
    }

    .link:hover {
      text-decoration: underline;
    }

    .error {
      color: #b91c1c;
      margin: 12px 0;
    }
  `],
})
export class OrdersComponent implements OnInit {

  private ordersService = inject(OrderUserService);
  private cdr = inject(ChangeDetectorRef);

  orders: Order[] | null = null;
  error: string | null = null;

  ngOnInit(): void {
    this.ordersService.getMyOrders().subscribe({
      next: (orders) => {
        this.orders = orders.map(o => ({
          ...o,
          subtotal: Number(o.subtotal),
          tax: Number(o.tax),
          discount: Number(o.discount),
          total: Number(o.total),
        }));

        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'No se pudieron cargar las órdenes';
        this.cdr.detectChanges();
      },
    });
  }
}
