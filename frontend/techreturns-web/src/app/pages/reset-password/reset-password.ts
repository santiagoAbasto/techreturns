import { Component, inject } from '@angular/core';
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

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './reset-password.html',
  styleUrl: './reset-password.scss',
})
export class ResetPassword {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private http = inject(HttpClient);

  loading = false;
  success = false;
  error = '';

  token = this.route.snapshot.queryParamMap.get('token');

  // ✅ FormGroup correcto
  form = this.fb.group(
    {
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required],
    },
    {
      validators: passwordMatchValidator,
    }
  );

  submit() {
    this.error = '';

    if (!this.token) {
      this.error = 'Token inválido o inexistente';
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const password = this.form.get('password')!.value;

    this.loading = true;

    this.http
      .post('http://localhost:3000/auth/reset-password', {
        token: this.token,
        newPassword: password, // ✅ NUNCA undefined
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
