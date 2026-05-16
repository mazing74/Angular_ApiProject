import { AsyncPipe, NgStyle } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { ProductService } from '../../core/services/product.service';
import { ProductCardComponent } from '../catalog/product-card.component';
import { CartService } from '../../core/services/cart.service';
import { AuthService } from '../../core/services/auth.service';
import { UserService } from '../../core/services/user.service';
import { ToastService } from '../../core/services/toast.service';
import { BannerDto } from '../../core/api.models';
import { BannerService } from '../../core/services/banner.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-home',
  imports: [AsyncPipe, NgStyle, RouterLink, ProductCardComponent],
  template: `
    @if (heroSlides$ | async; as slides) {
      <section class="hero-carousel section-card mb-5">
        @for (slide of slides; track slide.imageUrl; let index = $index) {
          @if (index === activeSlide) {
            <article class="home-hero" [ngStyle]="heroBackground(slide)">
              <div>
                <p class="eyebrow">{{ slide.title || 'Next-level hardware' }}</p>
                <h1>{{ heroTitle(slide, index) }}</h1>
                <p>{{ heroCopy(index) }}</p>
                <div class="d-flex gap-2">
                  <a [routerLink]="slide.targetUrl || '/store'" class="btn btn-brand">Shop now</a>
                  @if (!auth.currentUser()) { <a routerLink="/auth/register" class="btn btn-outline-dark">Create account</a> }
                </div>
              </div>
            </article>
          }
        }
        @if (slides.length > 1) {
          <button class="hero-arrow hero-prev" (click)="previousSlide(slides.length)" aria-label="Previous banner">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
          </button>
          <button class="hero-arrow hero-next" (click)="nextSlide(slides.length)" aria-label="Next banner">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
          </button>
          <div class="hero-dots">
            @for (slide of slides; track slide.imageUrl; let index = $index) {
              <button [class.active]="index === activeSlide" (click)="activeSlide = index" [attr.aria-label]="'Show banner ' + (index + 1)"></button>
            }
          </div>
        }
      </section>
    }
    <section>
      <div class="d-flex justify-content-between align-items-end mb-3">
        <div><p class="eyebrow mb-1">Featured</p><h2 class="h4 mb-0">Popular products</h2></div>
        <a routerLink="/store">View store</a>
      </div>
      <div class="row g-3">
        @for (product of featured$ | async; track product.id) {
          <div class="col-sm-6 col-lg-3"><app-product-card [product]="product" (add)="cart.add($event)" (wishlist)="addWishlist($event.id)" /></div>
        }
      </div>
    </section>
  `,
  styles: [`.hero-carousel{overflow:hidden;position:relative}.home-hero{min-height:380px;overflow:hidden;padding:clamp(1.5rem,5vw,4rem);position:relative;background-size:cover;background-position:center}.home-hero::before{background:linear-gradient(90deg,rgba(2,6,23,.94),rgba(2,6,23,.72),rgba(2,6,23,.2));content:'';inset:0;position:absolute}.home-hero::after{background:radial-gradient(circle,rgba(56,189,248,.3),transparent 70%);content:'';height:24rem;position:absolute;right:-4rem;top:-8rem;width:24rem}.home-hero>div{max-width:42rem;position:relative;z-index:1;margin-left:clamp(1.5rem,3vw,3rem)}.home-hero h1{font-size:clamp(2rem,5vw,3.5rem);font-weight:800;letter-spacing:-.05em;line-height:1}.home-hero p:not(.eyebrow){color:var(--muted);font-size:1.08rem}.hero-arrow{position:absolute;top:50%;transform:translateY(-50%);z-index:3;width:3.1rem;height:3.1rem;display:grid;place-items:center;border-radius:999px;border:1px solid rgba(148,163,184,.32);background:linear-gradient(145deg,rgba(15,23,42,.92),rgba(30,41,59,.76));color:var(--ink);backdrop-filter:blur(10px);box-shadow:0 14px 36px rgba(2,6,23,.45),inset 0 1px 0 rgba(255,255,255,.08);transition:transform .18s ease,background .18s ease,border-color .18s ease,box-shadow .18s ease,color .18s ease}.hero-arrow svg{width:1.55rem;height:1.55rem;display:block;filter:drop-shadow(0 0 10px rgba(56,189,248,.2))}.hero-arrow path{fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}.hero-arrow:hover{transform:translateY(-50%) scale(1.06);background:linear-gradient(145deg,rgba(8,47,73,.92),rgba(15,23,42,.88));border-color:var(--brand);color:#fff;box-shadow:0 0 0 1px rgba(56,189,248,.25),0 0 30px var(--glow),0 16px 42px rgba(2,6,23,.55)}.hero-arrow:active{transform:translateY(-50%) scale(.98)}.hero-prev{left:1rem}.hero-next{right:1rem}.hero-dots{bottom:1rem;display:flex;gap:.45rem;left:50%;position:absolute;transform:translateX(-50%);z-index:3}.hero-dots button{width:.65rem;height:.65rem;border-radius:999px;border:0;background:rgba(148,163,184,.55)}.hero-dots button.active{background:var(--brand);box-shadow:0 0 18px var(--glow)}@media(max-width:640px){.home-hero>div{margin-left:1.75rem}.hero-arrow{width:2.55rem;height:2.55rem}.hero-arrow svg{width:1.25rem;height:1.25rem}.hero-prev{left:.65rem}.hero-next{right:.65rem}}`],
})
export class HomeComponent {
  private readonly products = inject(ProductService);
  private readonly banners = inject(BannerService);
  private readonly user = inject(UserService);
  private readonly toast = inject(ToastService);
  readonly cart = inject(CartService);
  readonly auth = inject(AuthService);
  readonly featured$ = this.products.products$.pipe(map((items) => items.slice(0, 4)));
  readonly fallbackSlides: BannerDto[] = [
    { id: 0, title: 'RTX-ready battle stations', imageUrl: 'https://images.unsplash.com/photo-1593305841991-05c297ba4575?auto=format&fit=crop&w=1600&q=80', targetUrl: '/store', isActive: true },
    { id: 0, title: 'Precision peripherals', imageUrl: 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=1600&q=80', targetUrl: '/store', isActive: true },
    { id: 0, title: 'Creator-grade desk gear', imageUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1600&q=80', targetUrl: '/store', isActive: true },
  ];
  readonly heroSlides$ = this.banners.getActiveBanners().pipe(map((banners) => banners.length ? banners : this.fallbackSlides), catchError(() => of(this.fallbackSlides)));
  activeSlide = 0;
  message = '';

  nextSlide(total: number): void { this.activeSlide = (this.activeSlide + 1) % total; }
  previousSlide(total: number): void { this.activeSlide = (this.activeSlide - 1 + total) % total; }
  heroBackground(slide: BannerDto): Record<string, string> { return { backgroundImage: `url(${this.resolveImage(slide.imageUrl)})` }; }
  heroTitle(slide: BannerDto, index: number): string { return slide.title || ['Build the setup your future self deserves.', 'Hardware that keeps up with your ambition.', 'Dark-mode gear for serious performance.'][index % 3]; }
  heroCopy(index: number): string { return ['Premium gear, trusted checkout, and stock-aware shopping for people who care about performance.', 'Curated tech and gaming hardware with a fast, secure buying flow.', 'Upgrade your desk with high-performance hardware and clean delivery.'][index % 3]; }
  private resolveImage(imageUrl: string): string { return imageUrl.startsWith('/') ? environment.apiBaseUrl.replace('/api', '') + imageUrl : imageUrl; }

  addWishlist(productId: number): void {
    const userId = this.auth.userId();
    if (!userId) {
      this.message = ''; this.toast.error('Login first to save wishlist items.');
      return;
    }

    this.user.addToWishlist(userId, productId).subscribe({
      next: () => { this.message = ''; this.toast.success('Saved to wishlist.'); },
      error: () => { this.message = ''; this.toast.error('Could not save wishlist item.'); },
    });
  }
}
