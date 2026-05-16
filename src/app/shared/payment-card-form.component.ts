import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

export interface PaymentCardFormValue {
  cardNumber: string;
  expiry: string;
  cvc: string;
  country: string;
  cardholder: string;
}

@Component({
  selector: 'app-payment-card-form',
  imports: [FormsModule],
  template: `
    <section class="payment-card-shell">
      <div class="card-heading"><span>?</span> Card</div>
      <div class="row g-2">
        <div class="col-md-6">
          <label class="form-label">Card number</label>
          <div class="card-number-wrap">
            <input class="form-control" [class.is-invalid]="showCardNumberError" [ngModel]="cardNumber" (ngModelChange)="onCardNumberChange($event)" (blur)="touch('cardNumber')" inputmode="numeric" autocomplete="cc-number" maxlength="19" placeholder="1234 1234 1234 1234" />
            <span class="brand-pill">{{ detectedBrand }}</span>
          </div>
          @if (showCardNumberError) { <div class="invalid-feedback d-block">Enter a valid card number.</div> }
        </div>
        <div class="col-md-3">
          <label class="form-label">Expiration date</label>
          <input class="form-control" [class.is-invalid]="showExpiryError" [ngModel]="expiry" (ngModelChange)="onExpiryChange($event)" (blur)="touch('expiry')" inputmode="numeric" autocomplete="cc-exp" maxlength="5" placeholder="MM / YY" />
          @if (showExpiryError) { <div class="invalid-feedback d-block">Use a future MM/YY date.</div> }
        </div>
        <div class="col-md-3">
          <label class="form-label">Security code</label>
          <input class="form-control" [class.is-invalid]="showCvcError" [ngModel]="cvc" (ngModelChange)="onCvcChange($event)" (blur)="touch('cvc')" inputmode="numeric" autocomplete="cc-csc" maxlength="4" placeholder="CVC" />
          @if (showCvcError) { <div class="invalid-feedback d-block">Enter {{ expectedCvcLength }} digits.</div> }
        </div>
        <div class="col-md-6">
          <label class="form-label">Name on card</label>
          <input class="form-control" [class.is-invalid]="showCardholderError" [(ngModel)]="cardholder" (blur)="touch('cardholder')" autocomplete="cc-name" placeholder="Cardholder name" />
          @if (showCardholderError) { <div class="invalid-feedback d-block">Name on card is required.</div> }
        </div>
        <div class="col-md-6">
          <label class="form-label">Country</label>
          <select class="form-select" [(ngModel)]="country">
            <option>Egypt</option>
            <option>United States</option>
            <option>United Kingdom</option>
            <option>Saudi Arabia</option>
            <option>United Arab Emirates</option>
          </select>
        </div>
      </div>
    </section>
    <button class="btn btn-brand mt-3" (click)="submit()" [disabled]="!isValid">{{ buttonLabel }}</button>
  `,
  styles: [`
    .payment-card-shell{background:rgba(148,163,184,.17);border:1px solid rgba(148,163,184,.28);border-radius:.45rem;padding:1rem}
    .card-heading{display:flex;align-items:center;gap:.75rem;color:#86efac;font-weight:700;margin-bottom:1rem}
    .card-heading span{font-size:.85rem}
    .form-label{font-size:.9rem;margin-bottom:.35rem;color:var(--ink)}
    .card-number-wrap{position:relative}
    .card-number-wrap .form-control{padding-right:4.4rem}
    .brand-pill{position:absolute;right:.7rem;top:50%;transform:translateY(-50%);padding:.18rem .45rem;border-radius:.2rem;background:#1d4ed8;color:#fff;font-size:.65rem;font-weight:800;letter-spacing:.04em}
    .invalid-feedback{font-size:.78rem}
  `],
})
export class PaymentCardFormComponent {
  @Input() buttonLabel = 'Save payment method';
  @Output() readonly save = new EventEmitter<PaymentCardFormValue>();
  cardNumber = '';
  expiry = '';
  cvc = '';
  country = 'Egypt';
  cardholder = '';
  submitted = false;
  touched = { cardNumber: false, expiry: false, cvc: false, cardholder: false };

  get cardDigits(): string { return this.cardNumber.replace(/\D/g, ''); }
  get detectedBrand(): string {
    const digits = this.cardDigits;
    if (/^3[47]/.test(digits)) return 'AMEX';
    if (/^4/.test(digits)) return 'VISA';
    if (/^(5[1-5]|2[2-7])/.test(digits)) return 'MC';
    return 'CARD';
  }
  get expectedCvcLength(): number { return this.detectedBrand === 'AMEX' ? 4 : 3; }
  get cardNumberValid(): boolean {
    const lengthOk = this.detectedBrand === 'AMEX' ? this.cardDigits.length === 15 : this.cardDigits.length === 16;
    return lengthOk && this.luhnValid(this.cardDigits);
  }
  get expiryValid(): boolean {
    const match = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(this.expiry);
    if (!match) return false;
    const month = Number(match[1]);
    const year = 2000 + Number(match[2]);
    const lastMomentOfMonth = new Date(year, month, 0, 23, 59, 59, 999);
    return lastMomentOfMonth >= new Date();
  }
  get cvcValid(): boolean { return new RegExp(`^\\d{${this.expectedCvcLength}}$`).test(this.cvc); }
  get cardholderValid(): boolean { return this.cardholder.trim().length >= 2; }
  get isValid(): boolean { return this.cardNumberValid && this.expiryValid && this.cvcValid && this.cardholderValid && !!this.country; }
  get showCardNumberError(): boolean { return (this.submitted || this.touched.cardNumber) && !this.cardNumberValid; }
  get showExpiryError(): boolean { return (this.submitted || this.touched.expiry) && !this.expiryValid; }
  get showCvcError(): boolean { return (this.submitted || this.touched.cvc) && !this.cvcValid; }
  get showCardholderError(): boolean { return (this.submitted || this.touched.cardholder) && !this.cardholderValid; }

  onCardNumberChange(value: string): void {
    const digits = value.replace(/\D/g, '').slice(0, 16);
    this.cardNumber = digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  }
  onExpiryChange(value: string): void {
    const digits = value.replace(/\D/g, '').slice(0, 4);
    this.expiry = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
  }
  onCvcChange(value: string): void { this.cvc = value.replace(/\D/g, '').slice(0, 4); }
  touch(field: keyof typeof this.touched): void { this.touched[field] = true; }

  submit(): void {
    this.submitted = true;
    if (!this.isValid) return;
    this.save.emit({ cardNumber: this.cardNumber, expiry: this.expiry, cvc: this.cvc, country: this.country, cardholder: this.cardholder.trim() });
  }

  private luhnValid(digits: string): boolean {
    let sum = 0;
    let doubleNext = false;
    for (let index = digits.length - 1; index >= 0; index--) {
      let digit = Number(digits[index]);
      if (doubleNext) { digit *= 2; if (digit > 9) digit -= 9; }
      sum += digit;
      doubleNext = !doubleNext;
    }
    return sum > 0 && sum % 10 === 0;
  }
}
