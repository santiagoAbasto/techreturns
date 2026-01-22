import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of, tap, catchError } from 'rxjs';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { AuthUser } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly TOKEN_KEY = 'access_token';
  private readonly apiUrl = environment.apiUrl;

  // 🔑 null = no logueado | AuthUser = logueado
  private userSubject = new BehaviorSubject<AuthUser | null>(null);
  user$ = this.userSubject.asObservable();

  private hydrated = false; // 🔥 CLAVE

  constructor(
    private http: HttpClient,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object,
  ) { }

  private isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }

  /* =========================
     STATE
  ========================= */

  get user(): AuthUser | null {
    return this.userSubject.value;
  }

  get isHydrated(): boolean {
    return this.hydrated;
  }

  isAuthenticated(): boolean {
    if (!this.isBrowser()) return false;
    return !!localStorage.getItem(this.TOKEN_KEY);
  }

  /* =========================
     LOGIN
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
          this.userSubject.next(res.user);
          this.hydrated = true;
        }),
      );
  }
  /* =========================
   REGISTER
========================= */

  register(payload: {
    fullName: string;
    email: string;
    password: string;
  }) {
    return this.http
      .post<{ access_token: string; user: AuthUser }>(
        `${this.apiUrl}/auth/register`,
        payload,
      )
      .pipe(
        tap((res) => {
          if (!this.isBrowser()) return;
          localStorage.setItem(this.TOKEN_KEY, res.access_token);
          this.userSubject.next(res.user);
          this.hydrated = true;
        }),
      );
  }



  /* =========================
     HYDRATE (CLAVE)
  ========================= */

  hydrate(): Observable<AuthUser | null> {
    if (!this.isBrowser()) {
      this.hydrated = true;
      return of(null);
    }

    const token = localStorage.getItem(this.TOKEN_KEY);
    if (!token) {
      this.userSubject.next(null);
      this.hydrated = true;
      return of(null);
    }

    return this.http.get<AuthUser>(`${this.apiUrl}/auth/me`).pipe(
      tap((user) => {
        this.userSubject.next(user);
        this.hydrated = true;
      }),
      catchError(() => {
        this.logout();
        this.hydrated = true;
        return of(null);
      }),
    );
  }

  logout(): void {
    if (this.isBrowser()) {
      localStorage.removeItem(this.TOKEN_KEY);
    }
    this.userSubject.next(null);
    this.router.navigate(['/login']);
  }
}
