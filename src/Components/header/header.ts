import { AsyncPipe } from '@angular/common';
import { Component, HostListener, effect, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../app/core/services/auth.service';
import { CartService } from '../../app/core/services/cart.service';
import { UserService } from '../../app/core/services/user.service';
import { ThemeService } from '../../app/core/services/theme.service';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive, AsyncPipe],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
  readonly auth = inject(AuthService);
  readonly cart = inject(CartService);
  readonly theme = inject(ThemeService);
  private readonly user = inject(UserService);
  private readonly router = inject(Router);
  accountOpen = false;
  fullName = '';

  constructor() {
    effect(() => {
      const id = this.auth.currentUser()?.id;
      if (id) this.user.getProfile(id).subscribe((profile) => this.fullName = profile.profile?.fullName ?? '');
      else this.fullName = '';
    });
  }

  get initials(): string {
    const source = this.fullName || this.auth.currentUser()?.name || this.auth.currentUser()?.email || 'U';
    const parts = source.trim().split(/[\s._-]+/).filter(Boolean);
    return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase() || 'U';
  }

  @HostListener('document:click')
  closeMenus(): void {
    this.accountOpen = false;
  }

  toggleAccount(event: MouseEvent): void {
    event.stopPropagation();
    this.accountOpen = !this.accountOpen;
  }

  logout(): void {
    this.auth.logout();
    this.accountOpen = false;
    this.router.navigateByUrl('/');
  }
}
