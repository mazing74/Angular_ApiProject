import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CategoryService } from '../../core/services/category.service';
import { ProductService } from '../../core/services/product.service';
import { SellerService } from '../../core/services/seller.service';
import { ToastService } from '../../core/services/toast.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-product-editor',
  imports: [FormsModule, AsyncPipe],
  template: `
    <section class="section-card p-4">
      <h1 class="h3 mb-3">{{ productId ? 'Edit' : 'Create' }} product</h1>
      <div class="row g-2">
        <div class="col-md-6"><input class="form-control" [(ngModel)]="name" placeholder="Name" /></div>
        <div class="col-md-6"><select class="form-select" [(ngModel)]="categoryId">@for (category of categories$ | async; track category.id) { <option [ngValue]="category.id">{{ category.name }}</option> }</select></div>
        <div class="col-md-3"><input class="form-control" type="number" min="0" step="0.01" [ngModel]="price" (ngModelChange)="price = nonNegative($event)" placeholder="Price" /></div>
        <div class="col-md-3"><input class="form-control" type="number" min="0" step="1" [ngModel]="stock" (ngModelChange)="stock = nonNegativeInteger($event)" placeholder="Stock" /></div>
        <div class="col-12">
          <div class="image-picker">
            <input class="form-control" [(ngModel)]="imageUrl" (ngModelChange)="imagePreview = resolveImage($event)" placeholder="Paste image URL or choose a file" />
            <label class="choose-image">
              Choose file
              <input type="file" accept="image/*" (change)="selectImage($event)" />
            </label>
          </div>
        </div>
        @if (imagePreview) { <div class="col-12"><img class="product-preview" [src]="imagePreview" alt="Product image preview" /></div> }
        <div class="col-12"><textarea class="form-control" [(ngModel)]="description" placeholder="Description"></textarea></div>
      </div>
      <button class="btn btn-brand mt-3" (click)="save()" [disabled]="uploading">{{ uploading ? 'Uploading image...' : 'Save product' }}</button>
    </section>
  `,
  styles: [`.image-picker{display:grid;grid-template-columns:1fr auto}.image-picker .form-control{border-radius:.45rem 0 0 .45rem}.choose-image{align-items:center;background:var(--soft);border:1px solid var(--line);border-left:0;border-radius:0 .45rem .45rem 0;color:var(--ink);cursor:pointer;display:inline-flex;margin:0;padding:0 .95rem;white-space:nowrap}.choose-image:hover{border-color:var(--brand);color:var(--brand)}.choose-image input{display:none}.product-preview{max-width:180px;max-height:140px;object-fit:cover;border:1px solid var(--line);border-radius:.45rem;background:var(--surface-2)}@media(max-width:640px){.image-picker{grid-template-columns:1fr}.image-picker .form-control,.choose-image{border-radius:.45rem;border:1px solid var(--line)}.choose-image{justify-content:center;padding:.65rem .95rem}}`],
})
export class ProductEditorComponent {
  private readonly categories = inject(CategoryService);
  private readonly sellerService = inject(SellerService);
  private readonly products = inject(ProductService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  readonly categories$ = this.categories.getCategories();
  readonly productId = Number(this.route.snapshot.paramMap.get('id')) || null;
  name = '';
  description = '';
  price = 0;
  stock = 0;
  imageUrl = '';
  imagePreview = '';
  uploading = false;
  categoryId: number | null = null;
  sellerId: number | null = null;
  message = '';

  constructor() {
    this.sellerService.me().subscribe((seller) => this.sellerId = seller?.id ?? null);
    if (this.productId) {
      this.products.findById(this.productId).subscribe((product) => {
        this.name = product.title;
        this.description = product.description;
        this.price = product.price;
        this.stock = product.stock;
        this.imageUrl = product.thumbnail;
        this.imagePreview = this.resolveImage(product.thumbnail);
        this.categoryId = product.categoryId ?? null;
      });
    }
  }


  selectImage(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { this.toast.error('Choose an image file.'); return; }
    if (file.size > 5_000_000) { this.toast.error('Image must be 5 MB or smaller.'); return; }
    this.imagePreview = URL.createObjectURL(file);
    this.uploading = true;
    this.products.uploadImage(file).subscribe({
      next: (result) => { this.imageUrl = result.imageUrl; this.imagePreview = this.resolveImage(result.imageUrl); this.uploading = false; this.toast.success('Image uploaded.'); },
      error: () => { this.uploading = false; this.toast.error('Could not upload image.'); },
    });
  }

  nonNegative(value: number | string | null): number { return Math.max(0, Number(value) || 0); }
  nonNegativeInteger(value: number | string | null): number { return Math.max(0, Math.floor(Number(value) || 0)); }
  resolveImage(imageUrl: string): string { return imageUrl?.startsWith('/') ? environment.apiBaseUrl.replace('/api', '') + imageUrl : imageUrl; }

  save(): void {
    if (!this.sellerId || !this.categoryId) {
      this.message = ''; this.toast.error('Seller profile and category are required.');
      return;
    }
    const body = { sellerId: this.sellerId, categoryId: this.categoryId, name: this.name, description: this.description, price: this.nonNegative(this.price), stock: this.nonNegativeInteger(this.stock), imageUrl: this.imageUrl, images: this.imageUrl ? [{ imageUrl: this.imageUrl, sortOrder: 0, isPrimary: true }] : [] };
    const request = this.productId ? this.products.update(this.productId, body) : this.products.create(body);
    request.subscribe({ next: () => this.router.navigateByUrl('/seller/inventory'), error: () => { this.message = ''; this.toast.error('Could not save product. Make sure your seller profile is approved.'); } });
  }
}

