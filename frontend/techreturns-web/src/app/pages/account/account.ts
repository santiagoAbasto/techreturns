import { Component, inject, Inject, PLATFORM_ID, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe, isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Observable, combineLatest, map, of, catchError } from 'rxjs';

import { AuthService } from '../../core/services/auth.service';
import { OrderUserService } from '../../core/services/order-user.service';
import { Order } from '../../core/models/order.model';
import { AuthUser } from '../../core/models/user.model';

type AccountViewModel = {
  user: AuthUser;
  displayName: string;
  initials: string;
  avatarUrl: string | null;
  orders: Order[];
  totalSpent: number;
  currency: string;
  latestStatus: string;
};

@Component({
  standalone: true,
  selector: 'app-account',
  imports: [CommonModule, DatePipe, CurrencyPipe, RouterLink],
  template: `
    <section class="account-shell" *ngIf="vm$ | async as vm">
      <section class="hero-card">
        <div class="profile-block">
          <div class="avatar-wrap">
            <img
              *ngIf="vm.avatarUrl; else initialsAvatar"
              [src]="vm.avatarUrl"
              [alt]="vm.displayName"
              class="avatar"
            />

            <ng-template #initialsAvatar>
              <div class="avatar fallback">{{ vm.initials }}</div>
            </ng-template>

            <label class="avatar-action">
              Change photo
              <input type="file" accept="image/*" (change)="onAvatarSelected($event)" />
            </label>
          </div>

          <div class="identity">
            <span class="eyebrow">Customer account</span>
            <h1>{{ vm.displayName }}</h1>
            <p>{{ vm.user.email }}</p>
            <div class="pill-row">
              <span class="pill">{{ vm.user.role === 'ADMIN' ? 'Admin account' : 'Verified shopper' }}</span>
              <span class="pill">Secure sign-in enabled</span>
            </div>
          </div>
        </div>

        <div class="hero-summary">
          <div class="metric-card">
            <span class="label">Orders placed</span>
            <strong>{{ vm.orders.length }}</strong>
          </div>
          <div class="metric-card">
            <span class="label">Lifetime spend</span>
            <strong>{{ vm.totalSpent | currency:vm.currency }}</strong>
          </div>
          <div class="metric-card">
            <span class="label">Latest status</span>
            <strong>{{ vm.latestStatus }}</strong>
          </div>
        </div>
      </section>

      <section class="grid">
        <article class="card details-card">
          <div class="card-head">
            <div>
              <span class="section-kicker">Profile</span>
              <h2>Account details</h2>
            </div>
            <a routerLink="/orders" class="text-link">View all orders</a>
          </div>

          <div class="details-grid">
            <div class="detail-item">
              <span class="label">Name</span>
              <strong>{{ vm.displayName }}</strong>
            </div>
            <div class="detail-item">
              <span class="label">Email</span>
              <strong>{{ vm.user.email }}</strong>
            </div>
            <div class="detail-item">
              <span class="label">Role</span>
              <strong>{{ vm.user.role }}</strong>
            </div>
            <div class="detail-item">
              <span class="label">Recovery</span>
              <strong>Email code enabled</strong>
            </div>
          </div>

          <div class="account-actions">
            <a routerLink="/forgot-password" class="primary-link">
              Reset password by email code
            </a>
            <a routerLink="/" class="secondary-link">
              Continue shopping
            </a>
          </div>
        </article>

        <article class="card security-card">
          <span class="section-kicker">Security</span>
          <h2>Password recovery</h2>
          <p>
            We now send a verification code and secure reset link to your email so
            you can recover access the same way whether you are on desktop or mobile.
          </p>

          <div class="security-steps">
            <div class="step">
              <span class="step-index">1</span>
              <div>
                <strong>Request a reset</strong>
                <p>Enter your account email from the sign-in screen.</p>
              </div>
            </div>
            <div class="step">
              <span class="step-index">2</span>
              <div>
                <strong>Check your inbox</strong>
                <p>Use the eight-digit code or open the secure recovery link.</p>
              </div>
            </div>
            <div class="step">
              <span class="step-index">3</span>
              <div>
                <strong>Create a new password</strong>
                <p>Finish the reset with a strong password and sign back in.</p>
              </div>
            </div>
          </div>
        </article>
      </section>

      <section class="card orders-card">
        <div class="card-head">
          <div>
            <span class="section-kicker">Recent activity</span>
            <h2>Recent orders</h2>
          </div>
          <a routerLink="/orders" class="text-link">Open order history</a>
        </div>

        <div class="empty-state" *ngIf="vm.orders.length === 0">
          <h3>No orders yet</h3>
          <p>Your purchases, shipping updates and invoices will appear here.</p>
        </div>

        <div class="orders-list" *ngIf="vm.orders.length > 0">
          <article class="order-row" *ngFor="let order of vm.orders.slice(0, 4)">
            <div class="order-meta">
              <span class="label">Order</span>
              <strong>{{ order.orderNumber }}</strong>
            </div>

            <div class="order-meta">
              <span class="label">Placed</span>
              <strong>{{ order.createdAt | date:'mediumDate' }}</strong>
            </div>

            <div class="order-meta">
              <span class="label">Status</span>
              <strong class="status" [class]="order.status.toLowerCase()">
                {{ statusLabel(order.status) }}
              </strong>
            </div>

            <div class="order-meta">
              <span class="label">Total</span>
              <strong>{{ order.total | currency:order.currency }}</strong>
            </div>

            <a [routerLink]="['/orders', order.id]" class="inline-link">View details</a>
          </article>
        </div>
      </section>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  styles: [`
    .account-shell {
      max-width: 1280px;
      margin: 0 auto;
      padding: 28px 20px 56px;
    }

    .hero-card,
    .card {
      border: 1px solid var(--border, #d5d9d9);
      background: var(--surface, #fff);
      box-shadow: 0 10px 24px rgba(15, 17, 17, 0.08);
      border-radius: 24px;
    }

    .hero-card {
      display: grid;
      grid-template-columns: minmax(0, 1.5fr) minmax(320px, 0.9fr);
      gap: 24px;
      padding: 28px;
      margin-bottom: 22px;
      background:
        radial-gradient(circle at top right, rgba(255, 216, 20, 0.22), transparent 24%),
        linear-gradient(135deg, #fff7d1 0%, #ffffff 55%);
    }

    .profile-block {
      display: flex;
      gap: 22px;
      align-items: center;
    }

    .avatar-wrap {
      display: grid;
      gap: 10px;
      justify-items: center;
    }

    .avatar {
      width: 112px;
      height: 112px;
      border-radius: 28px;
      object-fit: cover;
      border: 4px solid rgba(255, 255, 255, 0.92);
      box-shadow: 0 18px 36px rgba(15, 17, 17, 0.14);
      background: #eef3f6;
    }

    .avatar.fallback {
      display: grid;
      place-items: center;
      background: linear-gradient(135deg, #131921, #37475a);
      color: #fff;
      font-size: 34px;
      font-weight: 900;
      letter-spacing: -0.04em;
    }

    .avatar-action {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 38px;
      padding: 0 14px;
      border-radius: 999px;
      border: 1px solid rgba(19, 25, 33, 0.12);
      background: #fff;
      color: #111827;
      font-size: 13px;
      font-weight: 800;
      cursor: pointer;
      position: relative;
      overflow: hidden;
    }

    .avatar-action input {
      position: absolute;
      inset: 0;
      opacity: 0;
      cursor: pointer;
    }

    .identity h1 {
      margin: 14px 0 8px;
      font-size: clamp(2rem, 4vw, 3rem);
      line-height: 0.98;
      letter-spacing: -0.05em;
    }

    .identity p,
    .security-card p,
    .empty-state p,
    .step p {
      margin: 0;
      color: #5f6b76;
      line-height: 1.6;
    }

    .eyebrow,
    .section-kicker,
    .pill {
      display: inline-flex;
      align-items: center;
      min-height: 28px;
      width: fit-content;
      padding: 0 10px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 0.05em;
      text-transform: uppercase;
    }

    .eyebrow,
    .section-kicker {
      background: #131921;
      color: #fff;
    }

    .pill-row {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      margin-top: 16px;
    }

    .pill {
      background: rgba(19, 25, 33, 0.08);
      color: #111827;
    }

    .hero-summary {
      display: grid;
      gap: 14px;
      align-content: center;
    }

    .metric-card,
    .detail-item {
      display: grid;
      gap: 6px;
      padding: 18px;
      border-radius: 18px;
      background: rgba(19, 25, 33, 0.05);
      border: 1px solid rgba(19, 25, 33, 0.08);
    }

    .metric-card strong {
      font-size: 28px;
      line-height: 1;
    }

    .label {
      font-size: 12px;
      color: #5f6b76;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      font-weight: 800;
    }

    .grid {
      display: grid;
      grid-template-columns: minmax(0, 1.4fr) minmax(320px, 0.9fr);
      gap: 18px;
      margin-bottom: 18px;
    }

    .card {
      padding: 24px;
    }

    .card-head {
      display: flex;
      justify-content: space-between;
      gap: 14px;
      align-items: start;
      margin-bottom: 18px;
    }

    .card-head h2,
    .empty-state h3 {
      margin: 10px 0 0;
      font-size: 28px;
      line-height: 1.02;
      letter-spacing: -0.04em;
    }

    .details-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px;
    }

    .account-actions,
    .order-row {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
      align-items: center;
    }

    .account-actions {
      margin-top: 18px;
    }

    .primary-link,
    .secondary-link,
    .inline-link,
    .text-link {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      text-decoration: none;
      font-weight: 800;
    }

    .primary-link,
    .secondary-link {
      min-height: 44px;
      padding: 0 18px;
      border-radius: 999px;
      border: 1px solid transparent;
    }

    .primary-link {
      background: #ffd814;
      color: #111;
      border-color: #f0c14b;
    }

    .secondary-link {
      background: #fff;
      color: #111827;
      border-color: #c7d0d9;
    }

    .text-link,
    .inline-link {
      color: #111827;
    }

    .security-steps {
      display: grid;
      gap: 14px;
      margin-top: 18px;
    }

    .step {
      display: grid;
      grid-template-columns: auto 1fr;
      gap: 12px;
      align-items: start;
      padding: 14px;
      border-radius: 18px;
      background: #f8fbfb;
      border: 1px solid #edf1f1;
    }

    .step strong {
      display: block;
      margin-bottom: 4px;
    }

    .step-index {
      width: 32px;
      height: 32px;
      display: grid;
      place-items: center;
      border-radius: 999px;
      background: #131921;
      color: #fff;
      font-weight: 800;
    }

    .orders-list {
      display: grid;
      gap: 12px;
    }

    .order-row {
      justify-content: space-between;
      padding: 18px;
      border-radius: 18px;
      background: #fbfcfc;
      border: 1px solid #edf1f1;
    }

    .order-meta {
      display: grid;
      gap: 4px;
      min-width: 110px;
    }

    .status {
      display: inline-flex;
      width: fit-content;
      min-height: 30px;
      padding: 0 12px;
      border-radius: 999px;
      align-items: center;
      font-size: 12px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    .status.pending { background: #fef3c7; color: #92400e; }
    .status.paid { background: #dcfce7; color: #166534; }
    .status.shipped { background: #dbeafe; color: #1d4ed8; }
    .status.cancelled { background: #fee2e2; color: #991b1b; }
    .status.refunded { background: #e0e7ff; color: #4338ca; }

    .empty-state {
      padding: 10px 0 4px;
    }

    @media (max-width: 980px) {
      .hero-card,
      .grid {
        grid-template-columns: 1fr;
      }
    }

    @media (max-width: 720px) {
      .account-shell {
        padding-inline: 14px;
      }

      .hero-card,
      .card {
        padding: 20px;
      }

      .profile-block,
      .details-grid,
      .order-row {
        display: grid;
      }
    }
  `],
})
export class Account {
  private auth = inject(AuthService);
  private ordersService = inject(OrderUserService);

  user$ = this.auth.user$;
  private readonly fallbackUser: AuthUser = {
    id: 'guest',
    email: '',
    role: 'USER',
    name: 'Customer',
  };

  orders$: Observable<Order[]> = this.ordersService.getMyOrders().pipe(
    map((orders) =>
      (orders ?? []).map((o) => ({
        ...o,
        subtotal: Number(o.subtotal),
        tax: Number(o.tax),
        discount: Number(o.discount),
        total: Number(o.total),
      })),
    ),
    catchError(() => of([])),
  );

  vm$: Observable<AccountViewModel>;

  constructor(@Inject(PLATFORM_ID) private platformId: object) {
    const safeUser$ = this.user$.pipe(
      map((user) => user ?? this.fallbackUser),
    );

    this.vm$ = combineLatest([safeUser$, this.orders$.pipe(map((orders) => orders ?? []))]).pipe(
      map(([user, orders]) => ({
        user,
        displayName: user.name?.trim() || user.email || 'Customer',
        initials: this.getInitials(user),
        avatarUrl: this.getAvatar(user.id),
        orders,
        totalSpent: orders.reduce((sum, order) => sum + Number(order.total), 0),
        currency: orders[0]?.currency || 'USD',
        latestStatus: orders[0] ? this.statusLabel(orders[0].status) : 'No orders yet',
      })),
    );
  }

  onAvatarSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    const userId = this.auth.user?.id;

    if (!file || !userId) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : null;
      if (!result) return;
      localStorage.setItem(this.avatarStorageKey(userId), result);
      window.location.reload();
    };
    reader.readAsDataURL(file);
  }

  statusLabel(status: Order['status']): string {
    switch (status) {
      case 'PENDING':
        return 'Payment pending';
      case 'PAID':
        return 'Paid';
      case 'SHIPPED':
        return 'Shipped';
      case 'CANCELLED':
        return 'Cancelled';
      case 'REFUNDED':
        return 'Refunded';
      default:
        return status;
    }
  }

  private getInitials(user: AuthUser): string {
    const source = user.name?.trim() || user.email || 'TR';
    const parts = source.split(/\s+/).filter(Boolean);
    return parts.slice(0, 2).map((part) => part[0]?.toUpperCase() ?? '').join('') || 'TR';
  }

  private getAvatar(userId: string): string | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }

    return localStorage.getItem(this.avatarStorageKey(userId));
  }

  private avatarStorageKey(userId: string): string {
    return `techreturns_avatar_${userId}`;
  }
}
