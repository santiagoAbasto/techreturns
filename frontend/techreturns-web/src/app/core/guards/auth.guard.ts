import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  // ⏳ esperar hydrate
  if (!auth.isHydrated) {
    return true;
  }

  // ❌ NO autenticado (token manda)
  if (!auth.isAuthenticated()) {
    router.navigate(['/login'], {
      queryParams: { returnUrl: state.url },
    });
    return false;
  }

  // ✅ OK
  return true;
};
