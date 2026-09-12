import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './forgot-password.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './forgot-password.scss',
})
export class ForgotPassword {
  private fb = inject(FormBuilder);
  private http = inject(HttpClient);
  private router = inject(Router);

  loading = false;
  success = false;
  errorMsg = '';

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
  });

  submit() {
    this.errorMsg = '';
    this.success = false;

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const email = this.form.value.email!.trim();

    this.loading = true;

    this.http
      .post(`${environment.apiUrl}/auth/forgot-password`, { email })
      .subscribe({
        next: () => {
          this.loading = false;
          this.success = true;

          // Opcional: deshabilitar el formulario
          this.form.disable();
        },
        error: (err) => {
          this.loading = false;
          this.errorMsg =
            err?.error?.message ||
            'No se pudo procesar tu solicitud. Intenta de nuevo.';
        },
      });
  }
  goToLogin() {
    this.router.navigate(['/login']);
  }

  goToReset() {
    const email = this.form.getRawValue().email?.trim();
    this.router.navigate(['/reset-password'], {
      queryParams: email ? { email } : undefined,
    });
  }
}
