import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AddressDto } from '../../core/api.models';
import { apiError } from '../../core/http-error';
import { AuthService } from '../../core/services/auth.service';
import { UserService } from '../../core/services/user.service';
import { ToastService } from '../../core/services/toast.service';
import { PaymentCardFormComponent, PaymentCardFormValue } from '../../shared/payment-card-form.component';

@Component({
  selector: 'app-profile-editor',
  imports: [FormsModule, PaymentCardFormComponent],
  template: `
    <div class="row g-3">
      <div class="col-lg-4"><article class="section-card profile-card"><p class="eyebrow">Identity</p><h2 class="h5">Full name</h2><input class="form-control mt-3" [(ngModel)]="fullName" placeholder="Full name" /><button class="btn btn-brand mt-3">Save name</button></article></div>
      <div class="col-lg-4"><article class="section-card profile-card"><p class="eyebrow">Shipping</p><h2 class="h5">Profile address</h2>@if (defaultAddress) { <p class="mb-2">{{ formatAddress(defaultAddress) }}</p><div class="d-flex gap-2 mt-auto"><button class="btn btn-outline-dark flex-fill" disabled>Add an address</button><button class="btn btn-outline-danger" (click)="deleteAddress(defaultAddress.id)">Delete</button></div> } @else { <p class="text-secondary">No address saved yet.</p><button class="btn btn-outline-dark mt-auto" (click)="addressFormOpen = !addressFormOpen">Add an address</button> }</article></div>
      <div class="col-lg-4"><article class="section-card profile-card"><p class="eyebrow">Payment</p><h2 class="h5">Saved payment method</h2>@if (paymentDetails) { <p class="mb-2">{{ displayPaymentDetails }}</p><div class="d-flex gap-2 mt-auto"><button class="btn btn-outline-dark flex-fill" disabled>Add payment method</button><button class="btn btn-outline-danger" (click)="deleteCard()">Delete</button></div> } @else { <p class="text-secondary">No card saved yet.</p><button class="btn btn-outline-dark mt-auto" (click)="cardFormOpen = !cardFormOpen">Add payment method</button> }</article></div>
    </div>

    @if (addressFormOpen && !defaultAddress) {
      <section class="section-card p-4 mt-3"><h3 class="h5">Add address</h3><div class="row g-2"><div class="col-md-6"><input class="form-control" [(ngModel)]="line1" placeholder="Address line" /></div><div class="col-md-3"><input class="form-control" [(ngModel)]="city" placeholder="City" /></div><div class="col-md-3"><input class="form-control" [(ngModel)]="country" placeholder="Country" /></div></div><button class="btn btn-brand mt-3" (click)="addAddress()">Save address</button></section>
    }

    @if (cardFormOpen && !paymentDetails) {
      <section class="section-card p-4 mt-3"><h3 class="h5 mb-3">Add payment method</h3><app-payment-card-form (save)="saveCard($event)" /><p class="text-secondary small mt-2 mb-0">Only the brand and last four digits are stored. Stripe collects real card data securely at checkout.</p></section>
    }

  `,
  styles: [`.profile-card{display:flex;flex-direction:column;min-height:220px;padding:1.25rem}`],
})
export class ProfileEditorComponent {
  private readonly auth = inject(AuthService);
  private readonly user = inject(UserService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly toast = inject(ToastService);
  fullName = '';
  paymentDetails = '';
  addresses: AddressDto[] = [];
  addressFormOpen = false;
  cardFormOpen = false;
  line1 = ''; city = ''; country = '';
  message = ''; isError = false;
  constructor() { this.load(); }
  get defaultAddress(): AddressDto | undefined { return this.addresses.find((address) => address.isDefaultShipping) ?? this.addresses[0]; }
  get displayPaymentDetails(): string { return this.paymentDetails.replace(/[^\x20-\x7E]/g, '*').replace(/\*{2,}/g, '****'); }
  formatAddress(address: AddressDto): string { return [address.line1, address.city, address.country].filter(Boolean).join(', '); }
  load(): void { const id = this.auth.userId(); if (!id) return; this.user.getProfile(id).subscribe((profile) => { this.fullName = profile.profile?.fullName ?? ''; this.paymentDetails = profile.profile?.paymentDetails ?? ''; this.addresses = profile.addresses; this.cdr.detectChanges(); }); }
  saveProfile(): void { this.save(this.fullName, this.defaultAddress ? this.formatAddress(this.defaultAddress) : '', this.paymentDetails, 'Name saved.'); }
  addAddress(): void { const id = this.auth.userId(); if (!id || !this.line1.trim()) return; this.user.addAddress(id, { label: 'Home', line1: this.line1, line2: '', city: this.city, state: '', postalCode: '', country: this.country, isDefaultShipping: true, isDefaultBilling: true }).subscribe({ next: () => { this.addressFormOpen = false; this.line1 = this.city = this.country = ''; this.load(); this.setMessage('Address added.', false); }, error: (e) => this.setMessage(apiError(e), true) }); }
  deleteAddress(addressId: number): void { const id = this.auth.userId(); if (!id) return; this.user.deleteAddress(id, addressId).subscribe({ next: () => { this.addresses = this.addresses.filter((a) => a.id !== addressId); this.setMessage('Address deleted.', false); this.cdr.detectChanges(); }, error: (e) => this.setMessage(apiError(e), true) }); }
  saveCard(card: PaymentCardFormValue): void { const digits = card.cardNumber.replace(/\D/g, ''); if (digits.length < 4) return this.setMessage('Enter a valid card number.', true); const brand = digits.startsWith('5') ? 'Mastercard' : 'Visa'; this.paymentDetails = `${brand} **** ${digits.slice(-4)}`; this.cardFormOpen = false; this.save(this.fullName, this.defaultAddress ? this.formatAddress(this.defaultAddress) : '', this.paymentDetails, 'Payment method saved.'); }
  deleteCard(): void { this.paymentDetails = ''; this.save(this.fullName, this.defaultAddress ? this.formatAddress(this.defaultAddress) : '', '', 'Payment method deleted.'); }
  private save(fullName: string, address: string, paymentDetails: string, success: string): void { const id = this.auth.userId(); if (!id) return; this.user.updateProfile(id, { fullName, address, paymentDetails }).subscribe({ next: () => this.setMessage(success, false), error: (e) => this.setMessage(apiError(e), true) }); }
  private setMessage(message: string, isError: boolean): void { this.message = ''; this.isError = isError; isError ? this.toast.error(message) : this.toast.success(message); this.cdr.detectChanges(); }
}
