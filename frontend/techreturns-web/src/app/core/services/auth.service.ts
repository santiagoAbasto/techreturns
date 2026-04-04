import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of, tap, catchError, timeout } from 'rxjs';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { AuthUser } from '../models/user.model';
import { CartService } from '../cart/cart.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly TOKEN_KEY = 'access_token';
  private readonly apiUrl = environment.apiUrl;
  private readonly requestTimeoutMs = 5000;

  // UI STATE (NO usar en guards)
  private userSubject = new BehaviorSubject<AuthUser | null>(null);
  user$ = this.userSubject.asObservable();

  constructor(
    private http: HttpClient,
    private cart: CartService,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object,
  ) {}

  /* =========================
     HELPERS
  ========================= */

  private isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }

  /* =========================
     STATE
  ========================= */

  get user(): AuthUser | null {
    return this.userSubject.value;
  }

  // 🔑 FUENTE DE VERDAD PARA GUARDS
  isAuthenticated(): boolean {
    if (!this.isBrowser()) return false;
    return !!localStorage.getItem(this.TOKEN_KEY);
  }

  /* =========================
     AUTH
  ========================= */

  login(email: string, password: string) {
    return this.http
      .post<{ access_token: string; user: AuthUser }>(
        `${this.apiUrl}/auth/login`,
        { email, password },
      )
      .pipe(
        tap((res) => {
          if (!this.isBrowser()) return;
          localStorage.setItem(this.TOKEN_KEY, res.access_token);
          this.cart.attachUser(res.user.id);
          this.userSubject.next(res.user);
        }),
      );
  }

  register(payload: {
    fullName: string;
    email: string;
    password: string;
  }) {
    return this.http
      .post<{ user: AuthUser }>(
        `${this.apiUrl}/auth/register`,
        payload,
      );
  }

  getRoleFromToken(): AuthUser['role'] | null {
    if (!this.isBrowser()) return null;

    const token = localStorage.getItem(this.TOKEN_KEY);
    if (!token) return null;

    try {
      const [, payload] = token.split('.');
      if (!payload) return null;

      const decoded = JSON.parse(atob(payload)) as { role?: AuthUser['role'] };
      return decoded.role ?? null;
    } catch {
      return null;
    }
  }

  /* =========================
     SESSION RESTORE (SSR SAFE)
  ========================= */

  hydrate(): Observable<AuthUser | null> {
    if (!this.isBrowser()) return of(null);

    const token = localStorage.getItem(this.TOKEN_KEY);
    if (!token) {
      this.userSubject.next(null);
      return of(null);
    }

    return this.http
      .get<AuthUser>(`${this.apiUrl}/auth/me`)
      .pipe(
        timeout(this.requestTimeoutMs),
        tap((user) => {
          this.cart.attachUser(user.id);
          this.userSubject.next(user);
        }),
        catchError(() => {
          this.logout(false);
          return of(null);
        }),
      );
  }

  /* =========================
     LOGOUT
  ========================= */

  logout(redirect = true): void {
    if (this.isBrowser()) {
      localStorage.removeItem(this.TOKEN_KEY);
    }
    this.cart.detachUser();
    this.userSubject.next(null);

    if (redirect) {
      this.router.navigate(['/login']);
    }
  }
}
