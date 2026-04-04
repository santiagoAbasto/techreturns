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
    <header class="shell">
      <div class="utility">
        <span>Electronics Refurbished, Tested and Ready to Ship</span>
        <span>Support 24/7</span>
        <span>30-day returns</span>
      </div>

      <div class="header">
        <a routerLink="/" class="brand">
          <span class="brand-top">tech</span>
          <span class="brand-bottom">returns</span>
        </a>

        <nav class="nav">
          <a routerLink="/" class="nav-link">Catalog</a>
          <a routerLink="/dashboard" class="nav-link" *ngIf="user$ | async">Deals</a>
          <a routerLink="/orders" class="nav-link" *ngIf="user$ | async">Orders</a>
        </nav>

        <div class="actions">
          <ng-container *ngIf="user$ | async as user; else guest">
            <div class="account">
              <span class="micro">Signed in as</span>
              <span class="strong">{{ user.email }}</span>
            </div>

            <a routerLink="/account" class="link">Account</a>

            <button class="link danger" (click)="logout()">Sign out</button>
          </ng-container>

          <ng-template #guest>
            <a routerLink="/login" class="signin">Sign in</a>
          </ng-template>

          <a routerLink="/cart" class="cart">
            <span class="cart-icon">Cart</span>
            <span class="badge" *ngIf="itemsCount$ | async as c">{{ c }}</span>
          </a>
        </div>
      </div>
    </header>
  `,
  styles: [`
    .shell {
      position: sticky;
      top: 0;
      z-index: 60;
      box-shadow: 0 4px 18px rgba(15, 17, 17, 0.08);
    }

    .utility {
      display: flex;
      justify-content: center;
      gap: 24px;
      padding: 8px 16px;
      background: #232f3e;
      color: #d7e2ea;
      font-size: 12px;
      font-weight: 600;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 24px;
      padding: 14px 24px;
      background: #131921;
      color: #ffffff;
    }

    .brand {
      display: grid;
      text-decoration: none;
      line-height: 0.95;
      color: #ffffff;
      min-width: 120px;
    }

    .brand-top {
      font-size: 18px;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }

    .brand-bottom {
      font-size: 24px;
      font-weight: 900;
      color: #ffcc33;
      letter-spacing: 0.04em;
      text-transform: lowercase;
    }

    .nav {
      display: flex;
      align-items: center;
      gap: 18px;
      flex: 1;
    }

    .nav-link {
      color: #e6edf3;
      text-decoration: none;
      font-size: 14px;
      font-weight: 700;
    }

    .nav-link:hover,
    .link:hover,
    .signin:hover,
    .cart:hover {
      text-decoration: underline;
    }

    .actions {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-left: auto;
    }

    .account {
      display: grid;
      gap: 1px;
      text-align: right;
    }

    .micro {
      font-size: 11px;
      color: #d7e2ea;
    }

    .strong {
      font-size: 13px;
      font-weight: 700;
    }

    .link {
      font-size: 13px;
      background: none;
      border: none;
      cursor: pointer;
      text-decoration: none;
      color: #ffffff;
      font-weight: 700;
    }

    .signin {
      padding: 9px 14px;
      border-radius: 999px;
      background: #ffd814;
      color: #111;
      text-decoration: none;
      font-size: 13px;
      font-weight: 800;
      border: 1px solid rgba(255, 255, 255, 0.18);
    }

    .danger {
      color: #ffb3b3;
    }

    .cart {
      position: relative;
      text-decoration: none;
      color: #ffffff;
      font-weight: 800;
      padding-right: 12px;
    }

    .cart-icon {
      display: inline-flex;
      align-items: center;
      min-height: 36px;
    }

    .badge {
      position: absolute;
      top: 0;
      right: -2px;
      background: #ff9900;
      color: #111;
      font-size: 11px;
      font-weight: 900;
      border-radius: 999px;
      padding: 2px 6px;
      min-width: 18px;
      text-align: center;
    }

    @media (max-width: 900px) {
      .utility,
      .nav,
      .account {
        display: none;
      }

      .header {
        gap: 12px;
        padding: 12px 16px;
      }

      .actions {
        gap: 10px;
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
