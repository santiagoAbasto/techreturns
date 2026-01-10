import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { AuthUser } from '../models/user.model';

/* =========================
   TIPOS
========================= */
interface LoginResponse {
  access_token: string;
  user: AuthUser;
}

interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly TOKEN_KEY = 'techreturns_token';
  private readonly USER_KEY = 'techreturns_user';

  private readonly apiUrl = environment.apiUrl;

  /* =========================
     ESTADO REACTIVO
  ========================= */
  private userSubject = new BehaviorSubject<AuthUser | null>(null);
  user$ = this.userSubject.asObservable();

  constructor(private http: HttpClient) {}

  /* =========================
     AUTH API
  ========================= */

  login(email: string, password: string): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${this.apiUrl}/auth/login`, { email, password })
      .pipe(
        tap((res) => {
          this.setToken(res.access_token);
          this.setUser(res.user);
        }),
      );
  }

  register(payload: RegisterPayload): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${this.apiUrl}/auth/register`, payload)
      .pipe(
        tap((res) => {
          this.setToken(res.access_token);
          this.setUser(res.user);
        }),
      );
  }

  me(): Observable<AuthUser> {
    return this.http.get<AuthUser>(`${this.apiUrl}/auth/me`).pipe(
      tap((user) => {
        this.setUser(user);
      }),
    );
  }

  /* =========================
     TOKEN
  ========================= */

  setToken(token: string): void {
    if (typeof window === 'undefined') return; // SSR-safe
    localStorage.setItem(this.TOKEN_KEY, token);
  }

  getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(this.TOKEN_KEY);
  }

  hasToken(): boolean {
    return !!this.getToken();
  }

  /* =========================
     USER
  ========================= */

  setUser(user: AuthUser): void {
    if (typeof window === 'undefined') return;
    this.userSubject.next(user);
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
  }

  getUser(): AuthUser | null {
    return this.userSubject.value;
  }

  private loadUserFromStorage(): AuthUser | null {
    if (typeof window === 'undefined') return null;

    const raw = localStorage.getItem(this.USER_KEY);
    if (!raw) return null;

    try {
      return JSON.parse(raw) as AuthUser;
    } catch {
      return null;
    }
  }

  initFromStorage(): void {
    if (typeof window === 'undefined') return;

    const user = this.loadUserFromStorage();
    if (user) {
      this.userSubject.next(user);
    }
  }

  /* =========================
     LOGOUT
  ========================= */

  logout(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    this.userSubject.next(null);
  }
}
