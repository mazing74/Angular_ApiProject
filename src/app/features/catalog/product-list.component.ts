import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { ProductService } from '../../core/services/product.service';
import { UserService } from '../../core/services/user.service';
import { ToastService } from '../../core/services/toast.service';
import { CategorySidebarComponent } from './category-sidebar.component';
import { ProductCardComponent } from './product-card.component';

@Component({
  selector: 'app-product-list',
  imports: [AsyncPipe, FormsModule, CategorySidebarComponent, ProductCardComponent],
  template: `
    <section class="hero section-card mb-4 mb-lg-5">
      <div>
        <p class="eyebrow mb-2">New season</p>
        <h1>Engineered gear for players who notice every frame.</h1>
        <p>Discover premium hardware, precision peripherals, and dark-mode-ready tech built to perform.</p>
      </div>
    </section>
    <div class="row g-4">
      <aside class="col-md-3"><app-category-sidebar [categories]="(categories$ | async) ?? []" (categoryChange)="setCategory($event)" /></aside>
      <section class="col-md-9">
        <div class="section-card p-3 p-lg-4 mb-4">
          <div class="row g-2">
            <div class="col-md-5"><input class="form-control form-control-lg" [(ngModel)]="search" (ngModelChange)="searchInput$.next($event)" placeholder="Search products" /></div>
            <div class="col-md-3"><input class="form-control form-control-lg" type="number" min="0" [ngModel]="minPrice" (ngModelChange)="setMinPrice($event)" placeholder="Min price" /></div>
            <div class="col-md-3"><input class="form-control form-control-lg" type="number" min="0" [ngModel]="maxPrice" (ngModelChange)="setMaxPrice($event)" placeholder="Max price" /></div>
            <div class="col-md-1"><select class="form-select form-select-lg" [(ngModel)]="minRating" (ngModelChange)="setMinRating($event)"><option [ngValue]="null">&#9733;</option><option [ngValue]="1">1</option><option [ngValue]="2">2</option><option [ngValue]="3">3</option><option [ngValue]="4">4</option><option [ngValue]="5">5</option></select></div>
          </div>
        </div>
        <div class="row g-3">
          @if (products$ | async; as productList) {
            @for (product of productList; track product.id) {
              <div class="col-sm-6 col-lg-4"><app-product-card [product]="product" (add)="cart.add($event)" (wishlist)="addWishlist($event.id)" /></div>
            }
          } @else {
            @for (slot of skeletons; track slot) {
              <div class="col-sm-6 col-lg-4"><div class="skeleton product-skeleton"></div></div>
            }
          }
        </div>
        @if (catalog$ | async; as catalog) {
          @if (catalog.totalPages > 1) {
            <nav class="catalog-pagination mt-4" aria-label="Product pages">
              <button class="btn btn-outline-dark" (click)="setPage(catalog.page - 1)" [disabled]="catalog.page === 1">Previous</button>
              @for (page of pages(catalog.totalPages); track page) {
                <button class="btn" [class.btn-brand]="page === catalog.page" [class.btn-outline-dark]="page !== catalog.page" (click)="setPage(page)">{{ page }}</button>
              }
              <button class="btn btn-outline-dark" (click)="setPage(catalog.page + 1)" [disabled]="catalog.page === catalog.totalPages">Next</button>
            </nav>
          }
        }
      </section>
    </div>
  `,
  styles: [`.hero{overflow:hidden;padding:clamp(1.4rem,4vw,3rem);position:relative}.hero::after{background:radial-gradient(circle,rgba(56,189,248,.25),transparent 70%);content:'';height:18rem;position:absolute;right:-5rem;top:-7rem;width:18rem}.hero div{max-width:42rem;position:relative;z-index:1}.hero h1{font-size:clamp(1.8rem,4vw,3rem);font-weight:700;letter-spacing:-.04em;line-height:1.02;margin-bottom:1rem}.hero p:last-child{color:var(--muted);font-size:1.05rem;margin-bottom:0}.product-skeleton{border-radius:.45rem;height:340px}.catalog-pagination{display:flex;flex-wrap:wrap;gap:.5rem;justify-content:center}`],
})
export class ProductListComponent {
  readonly products = inject(ProductService);
  readonly cart = inject(CartService);
  readonly auth = inject(AuthService);
  private readonly user = inject(UserService);
  private readonly toast = inject(ToastService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly categories$ = this.products.categories();
  readonly products$ = this.products.products$;
  readonly catalog$ = this.products.catalog$;
  readonly searchInput$ = new Subject<string>();
  search = '';
  minPrice: number | null = null;
  maxPrice: number | null = null;
  minRating: number | null = null;
  readonly skeletons = [1, 2, 3, 4, 5, 6];
  message = '';

  constructor() {
    const query = this.route.snapshot.queryParamMap;
    this.setCategory(query.get('categoryId') ?? 'all');
    this.search = query.get('search') ?? '';
    this.maxPrice = query.get('maxPrice') ? Number(query.get('maxPrice')) : null;
    this.minPrice = query.get('minPrice') ? Number(query.get('minPrice')) : null;
    this.minRating = query.get('minRating') ? Number(query.get('minRating')) : null;
    const page = query.get('page') ? Number(query.get('page')) : 1;
    this.products.setSearch(this.search);
    this.products.setMaxPrice(this.maxPrice);
    this.products.setMinPrice(this.minPrice);
    this.products.setMinRating(this.minRating);
    this.products.setPage(page);
    this.searchInput$.pipe(debounceTime(300), distinctUntilChanged()).subscribe((value) => {
      this.products.setSearch(value);
      this.syncQuery({ search: value || null });
    });
  }

  setCategory(category: string): void { this.products.setCategory(category); this.syncQuery({ categoryId: category === 'all' ? null : category }); }
  setMaxPrice(value: number | null): void { const safe = this.nonNegativeOrNull(value); this.maxPrice = safe; this.products.setMaxPrice(safe); this.syncQuery({ maxPrice: safe || null }); }
  setMinPrice(value: number | null): void { const safe = this.nonNegativeOrNull(value); this.minPrice = safe; this.products.setMinPrice(safe); this.syncQuery({ minPrice: safe || null }); }
  setMinRating(value: number | null): void { this.products.setMinRating(value); this.syncQuery({ minRating: value || null }); }

  nonNegativeOrNull(value: number | null): number | null { const numberValue = Number(value); return Number.isFinite(numberValue) ? Math.max(0, numberValue) : null; }

  setPage(page: number): void { this.products.setPage(page); this.syncQuery({ page }); }
  pages(totalPages: number): number[] { return Array.from({ length: totalPages }, (_, index) => index + 1); }

  addWishlist(productId: number): void {
    const userId = this.auth.userId();
    if (!userId) { this.message = ''; this.toast.error('Login first to save wishlist items.'); return; }
    this.user.addToWishlist(userId, productId).subscribe({ next: () => { this.message = ''; this.toast.success('Saved to wishlist.'); }, error: () => { this.message = ''; this.toast.error('Could not save wishlist item.'); } });
  }

  private syncQuery(queryParams: Record<string, string | number | null>): void {
    this.router.navigate([], { relativeTo: this.route, queryParams, queryParamsHandling: 'merge' });
  }
}

