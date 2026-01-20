import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { map } from 'rxjs';

import { CartService } from '../../core/services/cart.service';
import { AuthService } from '../../core/services/auth.service';
import { OrdersService } from '../../core/services/orders.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './checkout.html',
  styleUrl: './checkout.scss',
})
export class Checkout {
  // 🔗 Services
  private cart = inject(CartService);
  private auth = inject(AuthService);
  private orders = inject(OrdersService);
  private router = inject(Router);

  // 📦 Estado reactivo
  items$ = this.cart.items$;
  totals$ = this.cart.items$.pipe(map(() => this.cart.totals));
  user$ = this.auth.user$;

  loading = false;
  error: string | null = null;

  // ✅ CONFIRMAR ORDEN (POST /orders)
  confirm() {
    const items = this.cart.items;

    if (items.length === 0) {
      this.error = 'El carrito está vacío';
      return;
    }

    const payload = {
      items: items.map(it => ({
        productId: it.id,
        quantity: it.qty,
      })),
    };

    this.loading = true;
    this.error = null;

    this.orders.createOrder(payload).subscribe({
      next: (order) => {
        console.log('✅ Orden creada:', order);

        // limpiar carrito
        this.cart.clear();

        // redirigir
        this.router.navigateByUrl('/dashboard');
      },
      error: (err) => {
        console.error('❌ Error al crear orden:', err);

        this.error =
          err?.error?.message ??
          'Ocurrió un error al confirmar la orden';

        this.loading = false;
      },
    });
  }
}
