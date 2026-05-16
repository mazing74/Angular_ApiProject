import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, combineLatest, map, switchMap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CategoryDto, PagedProductsDto, ProductDto, ProductImageUploadResponse, ProductRequest, ReviewDto, ReviewRequest } from '../api.models';
import { Product } from '../models';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly http = inject(HttpClient);
  private readonly category$ = new BehaviorSubject<string>('all');
  private readonly search$ = new BehaviorSubject<string>('');
  private readonly maxPrice$ = new BehaviorSubject<number>(Number.POSITIVE_INFINITY);
  private readonly minPrice$ = new BehaviorSubject<number | null>(null);
  private readonly minRating$ = new BehaviorSubject<number | null>(null);
  private readonly page$ = new BehaviorSubject<number>(1);

  readonly catalog$ = combineLatest([this.category$, this.search$, this.maxPrice$, this.minPrice$, this.minRating$, this.page$]).pipe(
    switchMap(([category, search, maxPrice, minPrice, minRating, page]) => {
      const params: Record<string, string | number> = {};
      if (search) params['Search'] = search;
      if (category !== 'all') params['CategoryId'] = Number(category);
      if (Number.isFinite(maxPrice)) params['MaxPrice'] = maxPrice;
      if (minPrice !== null) params['MinPrice'] = minPrice;
      if (minRating !== null) params['MinRating'] = minRating;
      params['Page'] = page;
      params['PageSize'] = 10;
      return this.http.get<PagedProductsDto>(`${environment.apiBaseUrl}/Products`, { params }).pipe(
        map((result) => ({ ...result, items: result.items.map((product) => this.toProduct(product)) })),
      );
    }),
  );
  readonly products$ = this.catalog$.pipe(map((result) => result.items));

  categories() {
    return this.http.get<CategoryDto[]>(`${environment.apiBaseUrl}/Categories`);
  }

  findById(id: number) {
    return this.http.get<ProductDto>(`${environment.apiBaseUrl}/Products/${id}`).pipe(map((product) => this.toProduct(product)));
  }

  setCategory(category: string): void {
    this.category$.next(category || 'all'); this.page$.next(1);
  }

  setSearch(search: string): void {
    this.search$.next(search); this.page$.next(1);
  }

  setMaxPrice(price: number | null): void {
    this.maxPrice$.next(price ?? Number.POSITIVE_INFINITY); this.page$.next(1);
  }

  setMinPrice(price: number | null): void {
    this.minPrice$.next(price); this.page$.next(1);
  }

  setMinRating(rating: number | null): void {
    this.minRating$.next(rating); this.page$.next(1);
  }

  setPage(page: number): void { this.page$.next(Math.max(1, page)); }

  create(body: ProductRequest) {
    return this.http.post<ProductDto>(`${environment.apiBaseUrl}/Products`, body);
  }

  update(id: number, body: ProductRequest) {
    return this.http.put(`${environment.apiBaseUrl}/Products/${id}`, body);
  }

  delete(id: number) {
    return this.http.delete(`${environment.apiBaseUrl}/Products/${id}`);
  }

  uploadImage(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<ProductImageUploadResponse>(`${environment.apiBaseUrl}/Products/images`, formData);
  }

  addReview(productId: number, body: ReviewRequest) {
    return this.http.post<ReviewDto>(`${environment.apiBaseUrl}/Products/${productId}/reviews`, body);
  }

  getReviews(productId: number) {
    return this.http.get<ReviewDto[]>(`${environment.apiBaseUrl}/Products/${productId}/reviews`);
  }

  private toProduct(product: ProductDto): Product {
    return {
      id: product.id,
      title: product.name ?? 'Unnamed product',
      description: product.description ?? '',
      price: product.price,
      category: product.category?.name ?? String(product.categoryId),
      categoryId: product.categoryId,
      thumbnail: this.resolveImage(product.imageUrl || product.images?.find((image) => image.isPrimary)?.imageUrl || 'https://placehold.co/600x400?text=Product'),
      stock: product.stock,
      rating: product.averageRating,
      reviewCount: product.reviewCount,
    };
  }

  private resolveImage(imageUrl: string): string {
    return imageUrl.startsWith('/') ? environment.apiBaseUrl.replace('/api', '') + imageUrl : imageUrl;
  }
}

