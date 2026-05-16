import { AsyncPipe, CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../../core/services/cart.service';

@Component({
  selector: 'app-cart-page',
  imports: [AsyncPipe, CurrencyPipe, RouterLink],
  template: `
    <div class="row g-4">
      <section class="col-lg-8">
        <div class="section-card p-3 p-lg-4">
          <p class="eyebrow mb-2">Your bag</p>
          <h1 class="h3 mb-4">Shopping cart</h1>
          @for (item of cart.items$ | async; track item.product.id) {
            <div class="cart-row">
              <div>
                <strong>{{ item.product.title }}</strong>
                <div class="text-secondary small">{{ item.product.price | currency }} each</div>
              </div>
              <div class="d-flex align-items-center gap-2">
                <button class="qty" [disabled]="item.quantity <= 1" (click)="cart.update(item.product.id, item.quantity - 1)">-</button>
                <span>{{ item.quantity }}</span>
                <button class="qty" (click)="cart.update(item.product.id, item.quantity + 1)">+</button>
              </div>
              <strong>{{ item.product.price * item.quantity | currency }}</strong>
              <button class="remove-item" (click)="cart.remove(item.product.id)" [attr.aria-label]="'Remove ' + item.product.title">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 7h16" />
                  <path d="M10 11v6" />
                  <path d="M14 11v6" />
                  <path d="M6 7l1 14h10l1-14" />
                  <path d="M9 7V4h6v3" />
                </svg>
                <span>Delete</span>
              </button>
            </div>
          }
        </div>
      </section>
      <aside class="col-lg-4">
        <div class="section-card p-4">
          <p class="eyebrow mb-2">Summary</p>
          <div class="d-flex justify-content-between mb-3"><span>Total</span><strong>{{ cart.total$ | async | currency }}</strong></div>
          @if (cart.items$ | async; as items) {
            <a routerLink="/checkout" class="btn btn-brand w-100" [class.disabled]="!items.length" [attr.aria-disabled]="!items.length">Continue to checkout</a>
          }
        </div>
      </aside>
    </div>
  `,
  styles: [`.cart-row{align-items:center;border-top:1px solid var(--line);display:grid;gap:1rem;grid-template-columns:1fr auto auto auto;padding:1rem 0}.qty{align-items:center;background:var(--surface);border:1px solid var(--line);border-radius:999px;color:var(--ink);display:inline-flex;height:2rem;justify-content:center;width:2rem}.qty:disabled{opacity:.45;cursor:not-allowed}.remove-item{align-items:center;background:rgba(244,63,94,.08);border:1px solid rgba(244,63,94,.55);border-radius:.45rem;color:#fb7185;display:inline-flex;gap:.45rem;padding:.45rem .7rem;transition:background .18s ease,border-color .18s ease,box-shadow .18s ease,color .18s ease}.remove-item svg{height:1rem;width:1rem}.remove-item path{fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round;stroke-width:1.8}.remove-item:hover{background:rgba(244,63,94,.16);border-color:#fb7185;color:var(--ink);box-shadow:0 0 20px rgba(244,63,94,.18)}@media(max-width:720px){.cart-row{grid-template-columns:1fr auto}.cart-row>strong{grid-column:1}.remove-item{justify-content:center}.remove-item span{display:none}}`],
})
export class CartPageComponent {
  readonly cart = inject(CartService);
}
