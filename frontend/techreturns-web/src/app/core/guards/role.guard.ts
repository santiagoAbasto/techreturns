import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const user = auth.getUser();

  // Si no hay usuario o no es ADMIN → fuera
  if (!user || user.role !== 'ADMIN') {
    router.navigateByUrl('/dashboard'); // fallback user
    return false;
  }

  return true;
};
