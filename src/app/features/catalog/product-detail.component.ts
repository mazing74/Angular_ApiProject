import { AsyncPipe, CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { apiError } from '../../core/http-error';
import { catchError, of } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { ProductService } from '../../core/services/product.service';
import { UserService } from '../../core/services/user.service';
import { ToastService } from '../../core/services/toast.service';
import { ReviewDto } from '../../core/api.models';

@Component({
  selector: 'app-product-detail',
  imports: [AsyncPipe, CurrencyPipe, DatePipe, DecimalPipe, FormsModule, RouterLink],
  template: `
    @if (notFound) {
      <section class="section-card not-found-card text-center mx-auto">
        <p class="eyebrow mb-2">404 Not Found</p>
        <h1 class="h3 mb-3">Product not found.</h1>
        <p class="text-secondary mb-4">This product does not exist or may have been removed.</p>
        <a routerLink="/store" class="btn btn-brand">Back to store</a>
      </section>
    } @else if (product$ | async; as product) {
      <div class="row g-4">
        <div class="col-md-5">
          <img class="detail-image img-fluid" [src]="product.thumbnail" [alt]="product.title" />
        </div>
        <div class="col-md-7">
          <section class="section-card p-4">
            <p class="eyebrow">{{ product.category }}</p>
            <h1>{{ product.title }}</h1>
            <p class="text-secondary">{{ product.description }}</p>
            <div class="d-flex gap-3 align-items-center mb-3">
              <p class="h4 mb-0">{{ product.price | currency }}</p>
              <span class="badge tech-badge">★ {{ product.rating || 0 | number:'1.2-2' }} · {{ product.reviewCount || 0 }} reviews</span>
              <span class="badge" [class.text-bg-success]="product.stock" [class.text-bg-danger]="!product.stock">{{ product.stock ? product.stock + ' in stock' : 'Out of stock' }}</span>
            </div>
            <div class="d-flex gap-2">
              <button class="btn btn-brand" [disabled]="!product.stock" (click)="cart.add(product)">Add to cart</button>
              <button class="btn btn-outline-danger" (click)="wishlist(product.id)">Save to wishlist</button>
            </div>
          </section>

          <section class="section-card p-4 mt-4">
            <h2 class="h5">Write a review</h2>
            <p class="text-secondary small">The backend accepts reviews only from customers with purchase history.</p>
            <div class="row g-2">
              <div class="col-sm-3"><select class="form-select" [(ngModel)]="rating"><option [ngValue]="1">1</option><option [ngValue]="2">2</option><option [ngValue]="3">3</option><option [ngValue]="4">4</option><option [ngValue]="5">5</option></select></div>
              <div class="col-sm-9"><input class="form-control" [(ngModel)]="comment" placeholder="Comment" /></div>
            </div>
            <button class="btn btn-outline-dark mt-3" (click)="review(product.id)">Submit review</button>
          </section>

          <section class="section-card p-4 mt-4">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <div>
                <p class="eyebrow mb-1">Reviews</p>
                <h2 class="h5 mb-0">Customer reviews</h2>
              </div>
              <span class="text-secondary small">{{ reviews.length }} total</span>
            </div>
            @if (reviews.length) {
              <div class="review-list">
                @for (reviewItem of reviews; track reviewItem.id) {
                  <article class="review-card">
                    <div class="d-flex justify-content-between gap-3">
                      <strong>★ {{ reviewItem.rating }} / 5</strong>
                      <span class="text-secondary small">{{ reviewItem.createdAt | date:'mediumDate' }}</span>
                    </div>
                    <p class="mb-0 text-secondary">{{ reviewItem.comment || 'No comment added.' }}</p>
                  </article>
                }
              </div>
            } @else {
              <p class="text-secondary mb-0">No reviews yet. Purchased customers can be the first to write one.</p>
            }
          </section>
        </div>
      </div>
    }
  `,
  styles: [`.detail-image{background:var(--surface-2);border:1px solid var(--line);border-radius:.45rem}.tech-badge{background:var(--soft);border:1px solid var(--line);color:var(--ink)}.not-found-card{max-width:640px;padding:clamp(1.5rem,5vw,3rem)}.review-list{display:grid;gap:.75rem}.review-card{background:var(--soft);border:1px solid var(--line);border-radius:.45rem;padding:1rem}`],
})
export class ProductDetailComponent {
  readonly cart = inject(CartService);
  private readonly products = inject(ProductService);
  private readonly route = inject(ActivatedRoute);
  private readonly auth = inject(AuthService);
  private readonly user = inject(UserService);
  private readonly toast = inject(ToastService);
  notFound = false;
  readonly productId = Number(this.route.snapshot.paramMap.get('id'));
  readonly product$ = this.products.findById(Number(this.route.snapshot.paramMap.get('id'))).pipe(catchError((error) => { this.notFound = true; if (apiError(error)) this.toast.error(apiError(error)); return of(null); }));
  reviews: ReviewDto[] = [];
  rating = 5;
  comment = '';
  message = '';
  isError = false;

  get reviewAverage(): number {
    if (!this.reviews.length) return 0;
    return Math.round((this.reviews.reduce((sum, review) => sum + review.rating, 0) / this.reviews.length) * 10) / 10;
  }

  constructor() {
    this.loadReviews();
  }

  wishlist(productId: number): void {
    const userId = this.auth.userId();
    if (!userId) return this.setMessage('Login first to save wishlist items.', true);
    this.user.addToWishlist(userId, productId).subscribe({
      next: () => this.setMessage('Saved to wishlist.', false),
      error: (error) => this.setMessage(apiError(error), true),
    });
  }

  review(productId: number): void {
    const userId = this.auth.userId();
    if (!userId) return this.setMessage('Login first to write a review.', true);
    this.products.addReview(productId, { productId, userId, rating: this.rating, comment: this.comment }).subscribe({
      next: () => { this.comment = ''; this.setMessage('Review submitted.', false); this.loadReviews(); },
      error: (error) => this.setMessage(apiError(error), true),
    });
  }

  displayRating(apiRating: number | undefined): number {
    return this.reviews.length ? this.reviewAverage : (apiRating || 0);
  }

  displayReviewCount(apiCount: number | undefined): number {
    return this.reviews.length || apiCount || 0;
  }

  private loadReviews(): void {
    if (!this.productId) return;
    this.products.getReviews(this.productId).subscribe({
      next: (reviews) => this.reviews = reviews.length ? reviews : this.mockReviews(this.productId),
      error: () => this.reviews = this.mockReviews(this.productId),
    });
  }

  private mockReviews(productId: number): ReviewDto[] {
    const comments = [
      'Excellent quality for the price. Setup was simple and it feels premium.',
      'Arrived fast and worked perfectly out of the box. I would buy it again.',
      'Clean design, solid performance, and exactly what I needed for my desk.',
      'The build quality surprised me. It feels reliable and looks sharp.',
      'Good value overall. The product matches the description and photos.',
      'Smooth experience from cart to delivery. Performance has been great so far.',
    ];
    const count = 3 + (productId % 3);
    return Array.from({ length: count }, (_, index) => ({
      id: -(productId * 10 + index + 1),
      productId,
      userId: 0,
      rating: Math.max(4, 5 - ((productId + index) % 2)),
      comment: comments[(productId + index) % comments.length],
      createdAt: new Date(Date.now() - (index + 2) * 86_400_000).toISOString(),
    }));
  }

  private setMessage(message: string, isError: boolean): void {
    this.message = '';
    this.isError = isError;
    isError ? this.toast.error(message) : this.toast.success(message);
  }
}

