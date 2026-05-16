import { Component, inject } from '@angular/core';
import { ToastService } from '../core/services/toast.service';
@Component({
  selector: 'app-toast-outlet',
  template: `<div class="toast-stack">@for (toast of toasts.items(); track toast.id) { <button class="site-toast" [class.success]="toast.tone === 'success'" [class.error]="toast.tone === 'error'" (click)="toasts.dismiss(toast.id)">{{ toast.text }}</button> }</div>`,
  styles: [`
    .toast-stack{position:fixed;right:1.25rem;bottom:1.25rem;z-index:3000;display:grid;gap:.7rem;width:min(360px,calc(100vw - 2.5rem))}
    .site-toast{width:100%;padding:1rem 1.1rem;text-align:left;color:var(--ink);background:var(--surface);border:1px solid var(--line);border-left:4px solid var(--brand);border-radius:.55rem;box-shadow:0 18px 45px rgba(2,6,23,.24);animation:toast-in .18s ease-out}
    .site-toast.success{border-left-color:#22c55e}.site-toast.error{border-left-color:#ef4444}
    @keyframes toast-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
  `]
}) export class ToastOutletComponent { readonly toasts = inject(ToastService); }
