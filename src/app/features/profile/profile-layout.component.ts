import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
@Component({
  selector: 'app-profile-layout',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `<div class="profile-shell"><aside class="section-card profile-sidebar"><p class="eyebrow mb-3">Account</p><a routerLink="details" routerLinkActive="active">Details</a><a routerLink="addresses" routerLinkActive="active">Addresses</a><a routerLink="orders" routerLinkActive="active">Order history</a></aside><section><h1 class="h3 mb-4">Profile</h1><router-outlet /></section></div>`,
  styles: [`.profile-shell{display:grid;gap:1.25rem;grid-template-columns:220px 1fr}.profile-sidebar{align-self:start;display:grid;gap:.45rem;padding:1rem}.profile-sidebar a{border-radius:.4rem;color:var(--muted);padding:.7rem .8rem;text-decoration:none}.profile-sidebar a.active,.profile-sidebar a:hover{background:var(--soft);color:var(--brand)}@media(max-width:800px){.profile-shell{grid-template-columns:1fr}}`],
})
export class ProfileLayoutComponent {}
