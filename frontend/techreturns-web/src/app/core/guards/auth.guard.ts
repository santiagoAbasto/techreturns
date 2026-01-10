import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  // SSR-safe: si no hay token, bloquea
  if (!auth.getToken()) {
    router.navigateByUrl('/login'); // la creamos en el paso 2.7
    return false;
  }

  return true;
};
