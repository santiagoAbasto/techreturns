import { firstValueFrom } from 'rxjs';
import { AuthService } from './auth.service';

export function authInitializer(auth: AuthService) {
  return () => firstValueFrom(auth.hydrate());
}
