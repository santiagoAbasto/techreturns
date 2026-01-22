import {
  ApplicationConfig,
  APP_INITIALIZER,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';

import { provideRouter } from '@angular/router';
import {
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';

import {
  provideClientHydration,
  withEventReplay,
} from '@angular/platform-browser';

import { routes } from './app.routes';
import { jwtInterceptor } from './core/interceptors/jwt.interceptor';

import { AuthService } from './core/services/auth.service';
import { authInitializer } from './core/services/auth.initializer';

export const appConfig: ApplicationConfig = {
  providers: [
    /* =========================
       GLOBAL
       ========================= */
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideClientHydration(withEventReplay()),

    /* =========================
       HTTP + JWT
       ========================= */
    provideHttpClient(
      withInterceptors([jwtInterceptor]),
    ),

    /* =========================
       🔥 AUTH INITIALIZER (CLAVE)
       ========================= */
    {
      provide: APP_INITIALIZER,
      useFactory: authInitializer,
      deps: [AuthService],
      multi: true,
    },
  ],
};
