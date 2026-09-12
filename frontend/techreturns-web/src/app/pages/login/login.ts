import { Component, inject, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { finalize } from 'rxjs/operators';

import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./login.scss'],
})
export class Login implements OnInit {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  loading = false;
  errorMsg = '';
  successMsg = '';

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  /* =========================
     INIT
  ========================= */
  ngOnInit() {
    const reset = this.route.snapshot.queryParamMap.get('reset');
    if (reset === 'success') {
      this.successMsg =
        '✅ Contraseña restablecida correctamente. Iniciá sesión.';
    }
  }

  /* =========================
     LOGIN
  ========================= */
  submit() {
    this.errorMsg = '';
    this.successMsg = '';

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const email = this.form.value.email!.trim().toLowerCase();
    const password = this.form.value.password!;

    this.loading = true;

    this.auth
      .login(email, password)
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: (res) => {
          // 🎯 Amazon-like redirect
          const returnUrl =
            this.route.snapshot.queryParamMap.get('returnUrl');

          if (returnUrl) {
            this.router.navigateByUrl(returnUrl);
            return;
          }

          // 🔁 Fallback por rol
          if (res.user.role === 'ADMIN') {
            this.router.navigateByUrl('/admin');
          } else {
            this.router.navigateByUrl('/');
          }
        },
        error: (err) => {
          const msg =
            err?.error?.message ||
            err?.message ||
            'Credenciales inválidas. Verificá tu email y contraseña.';

          this.errorMsg = Array.isArray(msg)
            ? msg.join(', ')
            : String(msg);
        },
      });
  }

  /* =========================
     LINKS
  ========================= */
  goToForgotPassword() {
    this.router.navigate(['/forgot-password']);
  }

  goToRegister() {
    this.router.navigate(['/register']);
  }
}
