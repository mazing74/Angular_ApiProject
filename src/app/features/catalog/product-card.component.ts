import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from '../../core/models';

@Component({
  selector: 'app-product-card',
  imports: [CurrencyPipe, DecimalPipe, RouterLink],
  template: `<article class="product-card h-100"><a [routerLink]="['/product', product.id]" class="image-wrap"><img [src]="product.thumbnail" [alt]="product.title" /></a><div class="p-3 d-grid gap-2"><div class="d-flex justify-content-between gap-2 align-items-start"><h2 class="h6 mb-0">{{ product.title }}</h2><span class="price">{{ product.price | currency }}</span></div><p class="meta mb-1">{{ product.category }} &middot; &#9733; {{ product.rating || 0 | number:'1.2-2' }} &middot; {{ product.stock }} in stock</p><div class="d-flex gap-2 mt-auto"><a [routerLink]="['/product', product.id]" class="btn btn-outline-dark btn-sm flex-fill">View</a><button class="btn btn-outline-danger btn-sm" aria-label="Add to wishlist" (click)="wishlist.emit(product)">&#9829;</button><button class="btn btn-brand btn-sm flex-fill" [disabled]="!product.stock" (click)="add.emit(product)">Add</button></div></div></article>`,
  styles: [`.product-card{background:var(--card-bg);border:1px solid var(--line);border-radius:.45rem;display:flex;flex-direction:column;overflow:hidden;transition:.22s ease}.product-card:hover{border-color:var(--brand);box-shadow:0 0 0 1px rgba(56,189,248,.18),0 0 28px rgba(56,189,248,.14);transform:translateY(-3px)}.image-wrap{background:var(--surface-2);display:block}img{height:220px;object-fit:cover;width:100%}.price{color:var(--brand);font-weight:700;white-space:nowrap}.meta{color:var(--muted);font-size:.88rem;text-transform:capitalize}`],
})
export class ProductCardComponent {
  @Input({ required: true }) product!: Product;
  @Output() readonly add = new EventEmitter<Product>();
  @Output() readonly wishlist = new EventEmitter<Product>();
}
