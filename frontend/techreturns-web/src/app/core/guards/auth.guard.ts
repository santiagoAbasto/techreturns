import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  // 🔑 El token es la única fuente de verdad
  if (!auth.isAuthenticated()) {
    return router.parseUrl(
      `/login?returnUrl=${encodeURIComponent(state.url)}`
    );
  }

  return true;
};
