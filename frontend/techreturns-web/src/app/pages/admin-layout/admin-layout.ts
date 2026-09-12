import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';

@Component({
  standalone: true,
  selector: 'app-admin-layout',
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="admin-shell">
      <aside class="sidebar">
        <a routerLink="/admin" class="brand">
          <span class="brand-top">techreturns</span>
          <span class="brand-bottom">admin console</span>
        </a>

        <nav class="nav">
          <a routerLink="/admin" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">
            <span class="nav-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 13h8V3H3z"></path>
                <path d="M13 21h8v-6h-8z"></path>
                <path d="M13 3h8v8h-8z"></path>
                <path d="M3 21h8v-4H3z"></path>
              </svg>
            </span>
            <span>Overview</span>
          </a>
          <a routerLink="/admin/products" routerLinkActive="active">
            <span class="nav-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <path d="M6 6h15"></path>
                <path d="M6 12h15"></path>
                <path d="M6 18h15"></path>
                <path d="M3 6h.01"></path>
                <path d="M3 12h.01"></path>
                <path d="M3 18h.01"></path>
              </svg>
            </span>
            <span>Catalog</span>
          </a>
          <a routerLink="/admin/orders" routerLinkActive="active">
            <span class="nav-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <path d="M9 11l3 3L22 4"></path>
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
              </svg>
            </span>
            <span>Orders</span>
          </a>
        </nav>

        <div class="sidebar-foot">
          <a routerLink="/" class="ghost-link">
            <span class="nav-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 11.5L12 4l9 7.5"></path>
                <path d="M5 10v10h14V10"></path>
              </svg>
            </span>
            <span>Open storefront</span>
          </a>
          <button type="button" class="logout" (click)="logout()">
            <span class="nav-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                <path d="M16 17l5-5-5-5"></path>
                <path d="M21 12H9"></path>
              </svg>
            </span>
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      <main class="content">
        <header class="topbar">
          <div>
            <span class="eyebrow">Backoffice</span>
            <h1>Operations and metrics</h1>
          </div>
          <p>Separate admin workspace for catalog, orders and revenue visibility.</p>
        </header>

        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  styles: [`
    .admin-shell {
      min-height: 100vh;
      display: grid;
      grid-template-columns: 280px 1fr;
      background: linear-gradient(180deg, #0f1720 0%, #16212c 100%);
    }

    .sidebar {
      display: flex;
      flex-direction: column;
      gap: 28px;
      padding: 24px 20px;
      background: rgba(10, 15, 20, 0.82);
      border-right: 1px solid rgba(255, 255, 255, 0.08);
      color: #fff;
    }

    .brand {
      text-decoration: none;
      color: #fff;
      display: grid;
      gap: 2px;
    }

    .brand-top {
      font-size: 22px;
      font-weight: 900;
      letter-spacing: -0.04em;
    }

    .brand-bottom {
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #9fb3c8;
      font-weight: 700;
    }

    .nav {
      display: grid;
      gap: 8px;
    }

    .nav a,
    .ghost-link,
    .logout {
      display: inline-flex;
      align-items: center;
      gap: 12px;
      min-height: 44px;
      padding: 0 14px;
      border-radius: 12px;
      color: #d6dfeb;
      text-decoration: none;
      font-weight: 700;
      background: transparent;
      border: 0;
      cursor: pointer;
      text-align: left;
    }

    .nav a:hover,
    .ghost-link:hover,
    .logout:hover {
      background: rgba(255, 255, 255, 0.08);
    }

    .nav a.active {
      background: #ffd814;
      color: #111;
    }

    .nav-icon {
      width: 18px;
      height: 18px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex: 0 0 auto;
    }

    .nav-icon svg {
      width: 18px;
      height: 18px;
    }

    .sidebar-foot {
      margin-top: auto;
      display: grid;
      gap: 10px;
    }

    .content {
      padding: 24px;
      background:
        radial-gradient(circle at top right, rgba(255, 216, 20, 0.08), transparent 18%),
        #f3f6f8;
    }

    .topbar {
      display: flex;
      justify-content: space-between;
      align-items: end;
      gap: 20px;
      margin-bottom: 22px;
    }

    .eyebrow {
      display: inline-flex;
      padding: 6px 10px;
      border-radius: 999px;
      background: #131921;
      color: #fff;
      font-size: 12px;
      font-weight: 800;
      text-transform: uppercase;
    }

    .topbar h1 {
      margin: 10px 0 0;
      font-size: 36px;
      line-height: 1;
      letter-spacing: -0.04em;
      color: #111827;
    }

    .topbar p {
      max-width: 420px;
      margin: 0;
      color: #5b6470;
      line-height: 1.5;
    }

    @media (max-width: 980px) {
      .admin-shell {
        grid-template-columns: 1fr;
      }

      .sidebar {
        gap: 16px;
        border-right: 0;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      }

      .nav,
      .sidebar-foot {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }

      .topbar {
        flex-direction: column;
        align-items: start;
      }
    }

    @media (max-width: 640px) {
      .content,
      .sidebar {
        padding: 16px 14px;
      }

      .nav,
      .sidebar-foot {
        grid-template-columns: 1fr;
      }

      .topbar h1 {
        font-size: 28px;
      }
    }
  `],
})
export class AdminLayout {
  private auth = inject(AuthService);
  private router = inject(Router);

  logout() {
    this.auth.logout(false);
    this.router.navigateByUrl('/login');
  }
}
