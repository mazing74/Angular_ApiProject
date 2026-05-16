import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { map, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthResponse, RegisterRequest, UserRoleCode } from '../api.models';
import { User, UserRole } from '../models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly tokenKey = 'commerce_token';
  private readonly userKey = 'commerce_user';
  readonly currentUser = signal<User | null>(this.readUser());

  login(email: string, password: string) {
    return this.http.post<AuthResponse>(`${environment.apiBaseUrl}/Auth/login`, { email, password }).pipe(
      tap((response) => this.persistSession(response)),
      map(() => true),
    );
  }

  register(fullName: string, email: string, password: string, phone = '', role: UserRoleCode = UserRoleCode.Customer) {
    const body: RegisterRequest = { fullName, email, password, phone, role };
    return this.http.post(`${environment.apiBaseUrl}/Auth/register`, body);
  }

  resendConfirmation(email: string) {
    return this.http.post(`${environment.apiBaseUrl}/Auth/resend-confirmation`, { email });
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    this.currentUser.set(null);
  }

  token(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  hasRole(role: UserRole): boolean {
    return this.currentUser()?.roles.includes(role) ?? false;
  }

  userId(): number | null {
    return this.currentUser()?.id ?? null;
  }

  private readUser(): User | null {
    try {
      const raw = localStorage.getItem(this.userKey);
      return raw ? JSON.parse(raw) as User : null;
    } catch {
      return null;
    }
  }

  private persistSession(response: AuthResponse): void {
    if (response.token) localStorage.setItem(this.tokenKey, response.token);
    const role = this.roleName(response.role);
    const email = response.email ?? '';
    const user: User = { id: response.userId, email, name: email.split('@')[0] || 'User', roles: [role] };
    localStorage.setItem(this.userKey, JSON.stringify(user));
    this.currentUser.set(user);
  }

  private roleName(role: UserRoleCode): UserRole {
    return role === UserRoleCode.Admin ? 'Admin' : role === UserRoleCode.Seller ? 'Seller' : 'Customer';
  }
}

