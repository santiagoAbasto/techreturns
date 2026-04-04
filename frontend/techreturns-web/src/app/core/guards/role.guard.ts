import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const roleGuard =
  (allowedRoles: string[]): CanActivateFn =>
  (_route, state) => {
    const auth = inject(AuthService);
    const router = inject(Router);

    // 🔑 Primero: autenticación por TOKEN
    if (!auth.isAuthenticated()) {
      return router.parseUrl(
        `/login?returnUrl=${encodeURIComponent(state.url)}`
      );
    }

    // ⚠️ El user puede no estar aún (refresh)
    const user = auth.user;
    const role = user?.role ?? auth.getRoleFromToken();

    if (!role) {
      auth.logout(false);
      return router.parseUrl(
        `/login?returnUrl=${encodeURIComponent(state.url)}`
      );
    }

    // ❌ Rol incorrecto
    if (!allowedRoles.includes(role)) {
      return router.parseUrl('/forbidden');
    }

    return true;
  };
