import { AsyncPipe, CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { ProductService } from '../../core/services/product.service';
import { UserService } from '../../core/services/user.service';

@Component({
  selector: 'app-wishlist',
  imports: [AsyncPipe, CurrencyPipe, RouterLink],
  template: `<section class="section-card p-4"><h1 class="h3 mb-3">Wishlist</h1>@if (wishlist$ | async; as items) { @for (item of items; track item.id) { <div class="wishlist-row"><img [src]="item.imageUrl || item.images[0]?.imageUrl || 'https://placehold.co/120x90?text=Product'" [alt]="item.name" /><div><a [routerLink]="['/product', item.id]">{{ item.name }}</a><div class="text-secondary small">{{ item.category?.name }}</div></div><span>{{ item.price | currency }}</span><button class="btn btn-sm btn-brand" (click)="addToCart(item.id)">Add to cart</button><button class="btn btn-sm btn-outline-danger" (click)="remove(item.id)">Remove</button></div> } @empty { <p class="text-secondary mb-0">No wishlist items yet.</p> } }</section>`,
  styles: [`.wishlist-row{align-items:center;border-top:1px solid var(--line);display:grid;gap:1rem;grid-template-columns:84px 1fr auto auto auto;padding:1rem 0}.wishlist-row img{background:#020617;border-radius:.4rem;height:64px;object-fit:cover;width:84px}@media(max-width:700px){.wishlist-row{grid-template-columns:72px 1fr}.wishlist-row span,.wishlist-row button{grid-column:2}}`],
})
export class WishlistComponent {
  private readonly auth = inject(AuthService);
  private readonly user = inject(UserService);
  private readonly products = inject(ProductService);
  private readonly cart = inject(CartService);
  wishlist$ = this.user.getWishlist(this.auth.userId() ?? 0);
  remove(productId: number): void {
    const id = this.auth.userId();
    if (!id) return;
    this.user.removeFromWishlist(id, productId).subscribe(() => this.wishlist$ = this.user.getWishlist(id));
  }
  addToCart(productId: number): void {
    this.products.findById(productId).subscribe((product) => this.cart.add(product));
  }
}
