import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { apiError } from '../../core/http-error';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { ToastService } from '../../core/services/toast.service';
@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="auth-card section-card mx-auto">
      <p class="eyebrow mb-2">Welcome back</p>
      <h1 class="h3 mb-3">Login</h1>
      <form [formGroup]="form" (ngSubmit)="submit()" class="d-grid gap-3">
        <input class="form-control" placeholder="Email" formControlName="email" />
        <input class="form-control" type="password" placeholder="Password" formControlName="password" />
        <button class="btn btn-brand" [disabled]="form.invalid">Login</button>
      </form>
      <div class="d-flex justify-content-between mt-3">
        <a routerLink="/auth/register">Register</a>
        <button class="btn btn-link p-0" (click)="resend()" [disabled]="!form.controls.email.valid">Resend confirmation</button>
      </div>
    </section>
  `,
  styles: [`.auth-card{max-width:420px;padding:clamp(1.25rem,4vw,2rem)}`],
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly cart = inject(CartService);
  private readonly toast = inject(ToastService);
  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });
  message = '';
  isError = false;
  submit(): void {
    this.message = '';
    const { email, password } = this.form.getRawValue();
    this.auth.login(email, password).subscribe({
      next: () => this.cart.mergeGuestCartAfterLogin().subscribe({ next: () => this.router.navigateByUrl('/store'), error: () => this.router.navigateByUrl('/store') }),
      error: (error) => {
        this.isError = true;
        this.message = '';
        this.toast.error(apiError(error));
      },
    });
  }

  resend(): void {
    const email = this.form.controls.email.value;
    this.auth.resendConfirmation(email).subscribe({
      next: () => {
        this.isError = false;
        this.message = '';
        this.toast.success('Confirmation email was sent if the account exists.');
      },
      error: (error) => {
        this.isError = true;
        this.message = '';
        this.toast.error(apiError(error));
      },
    });
  }
}
