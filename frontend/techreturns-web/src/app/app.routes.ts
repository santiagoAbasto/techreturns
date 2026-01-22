import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  /* =========================
     PUBLIC / CATÁLOGO
  ========================= */
  {
    path: '',
    loadComponent: () =>
      import('./pages/home/home')
        .then(m => m.Home),
  },

  /* =========================
     AUTH
  ========================= */
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login')
        .then(m => m.Login),
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./pages/register/register')
        .then(m => m.Register),
  },
  {
    path: 'forgot-password',
    loadComponent: () =>
      import('./pages/forgot-password/forgot-password')
        .then(m => m.ForgotPassword),
  },
  {
    path: 'reset-password',
    loadComponent: () =>
      import('./pages/reset-password/reset-password')
        .then(m => m.ResetPassword),
  },

  /* =========================
     CART (PÚBLICO)
  ========================= */
  {
    path: 'cart',
    loadComponent: () =>
      import('./pages/cart/cart')
        .then(m => m.CartPage),
  },

  /* =========================
     CHECKOUT (MIXTO)
     👉 success / error SON PÚBLICOS
  ========================= */

  // ✅ Stripe redirect — NO auth
  {
    path: 'checkout/success',
    loadComponent: () =>
      import('./pages/checkout-success/checkout-success')
        .then(m => m.CheckoutSuccessPage),
  },
  {
    path: 'checkout/error',
    loadComponent: () =>
      import('./pages/checkout-error/checkout-error')
        .then(m => m.CheckoutErrorPage),
  },

  // 🔒 Checkout real — requiere login
  {
    path: 'checkout',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/checkout/checkout')
        .then(m => m.Checkout),
  },

  /* =========================
     USER (PROTEGIDO)
  ========================= */
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/dashboard/dashboard')
        .then(m => m.Dashboard),
  },
  {
    path: 'account',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/account/account')
        .then(m => m.Account),
  },

  /* =========================
     ORDERS (USER)
  ========================= */
  {
    path: 'orders',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/orders/orders.component')
        .then(m => m.OrdersComponent),
  },
  {
    path: 'orders/:id',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/orders/order-detail.component')
        .then(m => m.OrderDetailComponent),
  },

  /* =========================
     ADMIN (PROTEGIDO + ROLE)
  ========================= */
  {
    path: 'admin',
    canActivate: [authGuard, roleGuard(['ADMIN'])],
    loadComponent: () =>
      import('./pages/admin-dashboard/admin-dashboard')
        .then(m => m.AdminDashboard),
  },
  {
    path: 'admin/orders',
    canActivate: [authGuard, roleGuard(['ADMIN'])],
    loadComponent: () =>
      import('./pages/admin-orders/admin-orders')
        .then(m => m.AdminOrders),
  },
  {
    path: 'admin/orders/:id',
    canActivate: [authGuard, roleGuard(['ADMIN'])],
    loadComponent: () =>
      import('./pages/admin-order-detail/admin-order-detail')
        .then(m => m.AdminOrderDetail),
  },

  /* =========================
     ERRORS
  ========================= */
  {
    path: 'forbidden',
    loadComponent: () =>
      import('./pages/forbidden/forbidden')
        .then(m => m.Forbidden),
  },

  /* =========================
     FALLBACK
  ========================= */
  {
    path: '**',
    redirectTo: '',
  },
];
