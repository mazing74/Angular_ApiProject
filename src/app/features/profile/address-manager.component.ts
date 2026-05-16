import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AddressDto } from '../../core/api.models';
import { AuthService } from '../../core/services/auth.service';
import { UserService } from '../../core/services/user.service';
import { ToastService } from '../../core/services/toast.service';
@Component({
  selector: 'app-address-manager', imports: [FormsModule],
  template: `<section class="section-card p-4"><div class="d-flex justify-content-between align-items-center gap-3"><div><h2 class="h5 mb-1">Addresses</h2><p class="text-secondary mb-0">Saved shipping addresses for this account.</p></div><button class="btn btn-outline-dark" (click)="formOpen = !formOpen">Add address</button></div>@if (formOpen) { <div class="row g-2 mt-3"><div class="col-md-6"><input class="form-control" [(ngModel)]="draft" placeholder="Address line" /></div><div class="col-md-3"><input class="form-control" [(ngModel)]="city" placeholder="City" /></div><div class="col-md-3"><input class="form-control" [(ngModel)]="country" placeholder="Country" /></div></div><button class="btn btn-brand mt-3" (click)="add()">Save address</button> }<div class="address-list mt-4">@for (address of addresses; track address.id) { <article class="address-row"><div><strong>{{ address.label }}</strong><p class="mb-0 text-secondary">{{ format(address) }}</p></div><div class="d-flex gap-2"><button class="btn btn-sm" [class.btn-secondary]="isDefault(address)" [class.btn-outline-dark]="!isDefault(address)" [disabled]="isDefault(address)" (click)="makeDefault(address.id)">{{ isDefault(address) ? 'Default address' : 'Make default address' }}</button><button class="btn btn-sm btn-outline-danger" (click)="deleteAddress(address.id)">Delete</button></div></article> } @empty { <p class="text-secondary mb-0">No addresses saved yet.</p> }</div></section>`,
  styles: [`.address-list{display:grid;gap:.8rem}.address-row{align-items:center;border-top:1px solid var(--line);display:flex;justify-content:space-between;gap:1rem;padding-top:1rem}`],
})
export class AddressManagerComponent {
  readonly user = inject(UserService); private readonly auth = inject(AuthService); private readonly toast = inject(ToastService); addresses: AddressDto[] = []; draft = ''; city = ''; country = ''; message = ''; formOpen = false;
  constructor() { this.load(); }
  get defaultAddressId(): number | null { return this.addresses.find((address) => address.isDefaultShipping)?.id ?? this.addresses[0]?.id ?? null; }
  isDefault(address: AddressDto): boolean { return address.id === this.defaultAddressId; }
  format(address: AddressDto): string { return [address.line1, address.city, address.country].filter(Boolean).join(', '); }
  load(): void { const id = this.auth.userId(); if (id) this.user.getProfile(id).subscribe((profile) => this.addresses = profile.addresses); }
  add(): void { const userId = this.auth.userId(); if (!userId || !this.draft.trim()) return; this.user.addAddress(userId, { label: 'Home', line1: this.draft.trim(), line2: '', city: this.city, state: '', postalCode: '', country: this.country, isDefaultShipping: !this.addresses.length, isDefaultBilling: !this.addresses.length }).subscribe(() => { this.draft = this.city = this.country = ''; this.formOpen = false; this.message = ''; this.toast.success('Address added.'); this.load(); }); }
  makeDefault(addressId: number): void { const userId = this.auth.userId(); if (!userId) return; this.user.setDefaultShippingAddress(userId, addressId).subscribe(() => { this.message = ''; this.toast.success('Default address updated.'); this.load(); }); }
  deleteAddress(addressId: number): void { const userId = this.auth.userId(); if (!userId) return; this.user.deleteAddress(userId, addressId).subscribe(() => { this.message = ''; this.toast.success('Address deleted.'); this.load(); }); }
}
