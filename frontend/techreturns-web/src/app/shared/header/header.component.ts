import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { Observable, map } from 'rxjs';

import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/cart/cart.service';
import { AuthUser } from '../../core/models/user.model';


@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <header class="header">
      <div class="left">
        <a routerLink="/" class="logo">Tech Returns</a>
      </div>

      <div class="right">
        <!-- 🛒 CARRITO -->
        <a
          *ngIf="user$ | async"
          routerLink="/cart"
          class="cart"
        >
          🛒
          <span class="badge" *ngIf="itemsCount$ | async as c">
            {{ c }}
          </span>
        </a>

        <!-- USUARIO LOGUEADO -->
        <ng-container *ngIf="user$ | async as user; else guest">
          <span class="welcome">Hola, {{ user.email }}</span>
          <a routerLink="/account" class="link">Mi cuenta</a>
          <button class="link danger" (click)="logout()">Salir</button>
        </ng-container>

        <!-- VISITANTE -->
        <ng-template #guest>
          <a routerLink="/login" class="btn">Iniciar sesión</a>
        </ng-template>
      </div>
    </header>
  `,
  styles: [`
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 14px 20px;
      border-bottom: 1px solid #e5e7eb;
      background: #ffffff;
      position: sticky;
      top: 0;
      z-index: 50;
    }

    .logo {
      font-weight: 800;
      font-size: 18px;
      text-decoration: none;
      color: #111827;
    }

    .right {
      display: flex;
      align-items: center;
      gap: 14px;
    }

    .welcome {
      font-size: 14px;
      color: #374151;
    }

    .link {
      font-size: 14px;
      background: none;
      border: none;
      cursor: pointer;
      text-decoration: none;
      color: #111827;
    }

    .btn {
      padding: 8px 14px;
      border-radius: 8px;
      border: 1px solid #d1d5db;
      text-decoration: none;
      font-size: 14px;
      color: #111827;
    }

    .danger {
      color: #b91c1c;
    }

    /* 🛒 */
    .cart {
      position: relative;
      font-size: 18px;
      text-decoration: none;
      color: #111827;
    }

    .badge {
      position: absolute;
      top: -6px;
      right: -10px;
      background: #ef4444;
      color: #fff;
      font-size: 11px;
      font-weight: 700;
      border-radius: 999px;
      padding: 2px 6px;
      min-width: 18px;
      text-align: center;
    }

    @media (max-width: 640px) {
      .welcome {
        display: none;
      }
    }
  `],
})
export class HeaderComponent {
  private auth = inject(AuthService);
  private cart = inject(CartService);
  private router = inject(Router);

  /** Usuario logueado */
  user$: Observable<AuthUser | null> = this.auth.user$;

  /** 🔢 Cantidad total de productos en el carrito (REACTIVO) */
  itemsCount$ = this.cart.cart$.pipe(
    map(items => items.reduce((acc, it) => acc + it.quantity, 0))
  );

  logout() {
    this.auth.logout();
    this.router.navigateByUrl('/login');
  }
}
