import { Component, inject } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { UserRoleCode } from '../../core/api.models';
import { AuthService } from '../../core/services/auth.service';
import { apiError } from '../../core/http-error';
import { ToastService } from '../../core/services/toast.service';
const passwordsMatch = (control: AbstractControl): ValidationErrors | null =>
  control.get('password')?.value === control.get('confirmPassword')?.value ? null : { passwordsMismatch: true };
@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule],
  template: `
    <section class="auth-card section-card mx-auto">
      <p class="eyebrow mb-2">Join us</p>
      <h1 class="h3 mb-3">Create account</h1>
      <form [formGroup]="form" (ngSubmit)="submit()" class="d-grid gap-3">
        <input class="form-control" placeholder="Name" formControlName="name" />
        <input class="form-control" placeholder="Email" formControlName="email" />
        <input class="form-control" type="password" placeholder="Password" formControlName="password" />
        <input class="form-control" type="password" placeholder="Confirm password" formControlName="confirmPassword" />
        <select class="form-select" formControlName="role">
          <option [ngValue]="UserRoleCode.Customer">User</option>
          <option [ngValue]="UserRoleCode.Seller">Seller</option>
        </select>
        <button class="btn btn-brand" [disabled]="form.invalid">Register</button>
      </form>
    </section>
  `,
  styles: [`.auth-card{max-width:460px;padding:clamp(1.25rem,4vw,2rem)}`],
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  readonly UserRoleCode = UserRoleCode;
  readonly form = this.fb.nonNullable.group(
    {
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required],
      role: [UserRoleCode.Customer, Validators.required],
    },
    { validators: passwordsMatch },
  );
  message = '';
  submit(): void {
    const { name, email, password, role } = this.form.getRawValue();
    this.auth.register(name, email, password, '', role).subscribe({
      next: () => { this.toast.success('Account created. Check your email if confirmation is required.'); this.router.navigateByUrl('/auth/login'); },
      error: (error) => { this.message = ''; this.toast.error(apiError(error)); },
    });
  }
}
