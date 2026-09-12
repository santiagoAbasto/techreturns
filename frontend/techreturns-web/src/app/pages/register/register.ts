import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs/operators';

import { AuthService } from '../../core/services/auth.service';

/* =========================
   VALIDADOR PASSWORD
========================= */
function passwordMatchValidator(
  group: AbstractControl,
): ValidationErrors | null {
  const pass = group.get('password')?.value;
  const confirm = group.get('confirmPassword')?.value;
  if (!pass || !confirm) return null;
  return pass === confirm ? null : { passwordMismatch: true };
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './register.scss',
})
export class Register {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  loading = false;
  errorMsg = '';
  successMsg = '';

  /* =========================
     FORM
  ========================= */
  form = this.fb.group(
    {
      fullName: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      password: [
        '',
        [
          Validators.required,
          Validators.minLength(8),
          Validators.pattern(/(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+/),
        ],
      ],
      confirmPassword: ['', [Validators.required]],
    },
    { validators: passwordMatchValidator },
  );

  /* =========================
     SUBMIT
  ========================= */
  submit() {
    this.errorMsg = '';
    this.successMsg = '';

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const fullName = this.form.value.fullName!.trim();
    const email = this.form.value.email!.trim().toLowerCase();
    const password = this.form.value.password!;

    this.loading = true;

    this.auth
      .register({ fullName, email, password })
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: () => {
          this.router.navigateByUrl('/login');
        },
        error: (err: any) => {
          const msg =
            err?.error?.message ||
            err?.message ||
            'No se pudo crear la cuenta. Intenta de nuevo.';

          this.errorMsg = Array.isArray(msg)
            ? msg.join(', ')
            : String(msg);
        },
      });
  }

  /* =========================
     HELPERS TEMPLATE
  ========================= */
  get f() {
    return this.form.controls;
  }

  get mismatch() {
    return this.form.errors?.['passwordMismatch'];
  }
}
