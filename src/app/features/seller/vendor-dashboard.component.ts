import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { SellerService } from '../../core/services/seller.service';

@Component({
  selector: 'app-vendor-dashboard',
  imports: [RouterLink, AsyncPipe, FormsModule],
  template: `<section class="section-card p-4"><p class="eyebrow">Vendor</p><h1 class="h3">Seller dashboard</h1>@if (seller$ | async; as seller) { @if (seller) { <div class="alert mt-3" [class.alert-success]="seller.isApproved" [class.alert-warning]="!seller.isApproved">Store: <strong>{{ seller.storeName }}</strong> — {{ seller.isApproved ? 'Approved' : 'Pending admin approval' }}</div><div class="d-flex gap-3 mt-3"><a class="btn btn-brand" routerLink="inventory">Inventory</a><a class="btn btn-outline-dark" routerLink="orders">Orders</a><a class="btn btn-outline-dark" routerLink="products/new">Add product</a></div> } @else { <h2 class="h5 mt-4">Become a seller</h2><div class="row g-2"><div class="col-md-6"><input class="form-control" [(ngModel)]="storeName" placeholder="Store name" /></div><div class="col-md-6"><input class="form-control" [(ngModel)]="businessRegistration" placeholder="Business registration" /></div></div><button class="btn btn-brand mt-3" (click)="register()">Create seller profile</button> } }</section>`,
})
export class VendorDashboardComponent {
  private readonly sellerService = inject(SellerService);
  private readonly auth = inject(AuthService);
  seller$ = this.sellerService.me();
  storeName = '';
  businessRegistration = '';
  register(): void {
    const userId = this.auth.userId();
    if (!userId) return;
    this.sellerService.register({ userId, storeName: this.storeName, businessRegistration: this.businessRegistration }).subscribe(() => this.seller$ = this.sellerService.me());
  }
}

