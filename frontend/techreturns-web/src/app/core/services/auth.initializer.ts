import { AuthService } from './auth.service';

export function authInitializer(auth: AuthService) {
  return () => {
    auth.hydrate().subscribe({
      error: () => {
        // No bloqueamos el bootstrap por restaurar sesion.
      },
    });
  };
}
