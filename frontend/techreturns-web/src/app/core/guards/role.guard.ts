import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const roleGuard =
  (allowedRoles: string[]): CanActivateFn =>
  (_route, state) => {
    const auth = inject(AuthService);
    const router = inject(Router);

    // ⏳ esperar hydrate
    if (!auth.isHydrated) {
      return true;
    }

    // ❌ no autenticado
    if (!auth.user) {
      router.navigate(['/login'], {
        queryParams: { returnUrl: state.url },
      });
      return false;
    }

    // ❌ rol incorrecto
    if (!allowedRoles.includes(auth.user.role)) {
      router.navigate(['/forbidden']);
      return false;
    }

    return true;
  };
