import { AsyncPipe, CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { ProductService } from '../../core/services/product.service';
import { SellerService } from '../../core/services/seller.service';

@Component({
  selector: 'app-inventory-manager',
  imports: [AsyncPipe, CurrencyPipe, RouterLink],
  template: `<section class="section-card p-4"><div class="d-flex justify-content-between align-items-center mb-3"><h1 class="h3 mb-0">Inventory</h1><a class="btn btn-brand" routerLink="../products/new">Add product</a></div>@for (product of products$ | async; track product.id) { <div class="inventory-row"><div><strong>{{ product.name }}</strong><br><small>{{ product.price | currency }} · Stock {{ product.stock }}</small></div><div><a class="btn btn-sm btn-outline-dark me-2" [routerLink]="['../products', product.id, 'edit']">Edit</a><button class="btn btn-sm btn-outline-danger" (click)="pendingDeleteId = product.id">Delete</button></div></div> }</section>@if (pendingDeleteId) { <div class="modal-backdrop"><div class="confirm-card"><h2 class="h5">Delete product?</h2><p class="text-secondary">This removes the product from the catalog.</p><div class="d-flex gap-2 justify-content-end"><button class="btn btn-outline-dark" (click)="pendingDeleteId = null">Cancel</button><button class="btn btn-danger" (click)="confirmDelete()">Delete</button></div></div></div> }`,
  styles: [`.inventory-row{align-items:center;border-top:1px solid var(--line);display:flex;justify-content:space-between;gap:1rem;padding:1rem 0}.inventory-row small{color:var(--muted)}.modal-backdrop{align-items:center;background:rgba(2,6,23,.72);display:flex;inset:0;justify-content:center;position:fixed;z-index:3000}.confirm-card{background:#0f172a;border:1px solid var(--line);border-radius:.6rem;max-width:380px;padding:1.25rem;width:calc(100% - 2rem)}`],
})
export class InventoryManagerComponent {
  private readonly seller = inject(SellerService);
  private readonly products = inject(ProductService);
  products$ = this.seller.me().pipe(switchMap((seller) => this.seller.getProducts(seller!.id)));
  pendingDeleteId: number | null = null;
  confirmDelete(): void { const id = this.pendingDeleteId; if (!id) return; this.products.delete(id).subscribe(() => { this.pendingDeleteId = null; this.products$ = this.seller.me().pipe(switchMap((seller) => this.seller.getProducts(seller!.id))); }); }
}
