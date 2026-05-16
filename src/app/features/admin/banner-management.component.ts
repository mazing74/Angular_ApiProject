import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../core/services/admin.service';

@Component({
  selector: 'app-banner-management',
  imports: [AsyncPipe, FormsModule],
  template: `<section class="section-card p-4"><h1 class="h3 mb-3">Banners</h1><div class="row g-2 mb-3"><input class="form-control col" [(ngModel)]="title" placeholder="Title" /><input class="form-control col" [(ngModel)]="imageUrl" placeholder="Image URL" /><input class="form-control col" [(ngModel)]="targetUrl" placeholder="Target URL" /></div><label class="form-check mb-3"><input class="form-check-input" type="checkbox" [(ngModel)]="isActive" /> Active</label><button class="btn btn-brand mb-4" (click)="create()">Create banner</button>@for (banner of banners$ | async; track banner.id) { <div class="border-top py-2"><strong>{{ banner.title }}</strong> — {{ banner.isActive ? 'Active' : 'Inactive' }}<br><small>{{ banner.imageUrl }}</small></div> }</section>`,
})
export class BannerManagementComponent {
  private readonly admin = inject(AdminService);
  banners$ = this.admin.getBanners();
  title = '';
  imageUrl = '';
  targetUrl = '';
  isActive = true;
  create(): void {
    this.admin.createBanner({ title: this.title, imageUrl: this.imageUrl, targetUrl: this.targetUrl, isActive: this.isActive }).subscribe(() => {
      this.title = '';
      this.imageUrl = '';
      this.targetUrl = '';
      this.banners$ = this.admin.getBanners();
    });
  }
}
