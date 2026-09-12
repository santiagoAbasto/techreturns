import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './reset-password.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './reset-password.scss',
})
export class ResetPassword {
  readonly codeLength = 8;
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private http = inject(HttpClient);

  loading = false;
  success = false;
  error = '';
  email = this.route.snapshot.queryParamMap.get('email');

  token = this.route.snapshot.queryParamMap.get('token');

  form = this.fb.group(
    {
      token: [
        this.token ?? '',
        [Validators.required, Validators.minLength(this.codeLength)],
      ],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required],
    },
    {
      validators: passwordMatchValidator,
    }
  );

  submit() {
    this.error = '';

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const token = this.form.get('token')!.value?.trim();
    const password = this.form.get('password')!.value;

    if (!token) {
      this.error = 'Codigo o token invalido';
      return;
    }

    this.loading = true;

    this.http
      .post(`${environment.apiUrl}/auth/reset-password`, {
        token,
        newPassword: password,
      })
      .subscribe({
        next: () => {
          this.success = true;
          this.loading = false;

          setTimeout(() => {
            this.router.navigate(['/login']);
          }, 2000);
        },
        error: (err) => {
          this.loading = false;
          this.error =
            err?.error?.message ||
            'No se pudo restablecer la contraseña';
        },
      });
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }
}

/* =========================
   VALIDATOR PURO (FUERA DE LA CLASE)
========================= */
function passwordMatchValidator(
  control: AbstractControl
): ValidationErrors | null {
  const password = control.get('password')?.value;
  const confirm = control.get('confirmPassword')?.value;

  if (!password || !confirm) return null;

  return password === confirm ? null : { notMatch: true };
}
