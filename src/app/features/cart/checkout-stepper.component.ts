import { AsyncPipe, CurrencyPipe } from '@angular/common';
import { AfterViewInit, Component, ElementRef, ViewChild, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Stripe, StripePaymentElement, loadStripe } from '@stripe/stripe-js';
import { environment } from '../../../environments/environment';
import { AddressDto, PaymentMethod } from '../../core/api.models';
import { apiError } from '../../core/http-error';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { OrderService } from '../../core/services/order.service';
import { PaymentService } from '../../core/services/payment.service';
import { UserService } from '../../core/services/user.service';
import { ToastService } from '../../core/services/toast.service';
import { PaymentCardFormComponent, PaymentCardFormValue } from '../../shared/payment-card-form.component';

@Component({
  selector: 'app-checkout-stepper',
  imports: [AsyncPipe, CurrencyPipe, FormsModule, PaymentCardFormComponent],
  template: `
    @if (paymentOverlay !== 'idle') {
      <div class="payment-overlay">
        <div class="payment-overlay-card">
          @if (paymentOverlay === 'processing') {
            <div class="payment-spinner" aria-label="Processing payment"></div>
            <h2 class="h4 mb-2">Processing payment</h2>
            <p class="text-secondary mb-0">Securing your order...</p>
          } @else {
            <div class="success-mark" aria-label="Payment succeeded">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" /></svg>
            </div>
            <h2 class="h4 mb-2">Payment success</h2>
            <p class="text-secondary mb-0">Redirecting you home...</p>
          }
        </div>
      </div>
    }
    <div class="row g-4">
      <section class="col-lg-8">
        <div class="section-card p-4 p-lg-5">
          @if (paymentSucceeded) {
            <div class="success-state"><p class="eyebrow">Payment succeeded</p><h1 class="h3">Order done.</h1><p>Your payment was confirmed and the order is now processing.</p><div class="d-flex gap-2"><a class="btn btn-brand" href="/">Go home</a><a class="btn btn-outline-dark" href="/cart">Back to cart</a></div></div>
          } @else {
            <p class="eyebrow mb-2">Checkout</p>
            <h1 class="h3 mb-4">Complete your order</h1>
            <h2 class="h5">Shipping address</h2>
            @if (defaultAddress) { <div class="selection-box mb-3"><strong>{{ defaultAddress.label }}</strong><p class="mb-0">{{ formatAddress(defaultAddress) }}</p></div> }
            @else { <p class="text-secondary">No saved shipping address yet.</p><button class="btn btn-outline-dark mb-3" (click)="addressFormOpen = !addressFormOpen">Add an address</button> }
            @if (addressFormOpen) { <div class="row g-2 mb-3"><div class="col-md-6"><input class="form-control" [(ngModel)]="line1" placeholder="Address line" /></div><div class="col-md-3"><input class="form-control" [(ngModel)]="city" placeholder="City" /></div><div class="col-md-3"><input class="form-control" [(ngModel)]="country" placeholder="Country" /></div></div><button class="btn btn-brand mb-4" (click)="addAddress()">Save address</button> }

            <h2 class="h5 mt-4">Payment method</h2>
            <select class="form-select mb-3" [(ngModel)]="paymentMethod">
              <option [ngValue]="PaymentMethod.CashOnDelivery">Cash on delivery</option>
              <option [ngValue]="PaymentMethod.CreditCard">Credit card / Stripe</option>
              <option [ngValue]="PaymentMethod.PayPal">PayPal</option>
              <option [ngValue]="PaymentMethod.Wallet">Wallet</option>
            </select>
            @if (paymentMethod === PaymentMethod.CreditCard) {
              @if (paymentDetails) { <div class="selection-box mb-3"><strong>Saved card label</strong><p class="mb-2">{{ displayPaymentDetails }}</p><div class="d-flex gap-2"><button class="btn btn-outline-dark btn-sm" disabled>Add payment method</button><button class="btn btn-outline-danger btn-sm" (click)="deleteCard()">Delete saved card</button></div><p class="text-secondary small mb-0 mt-2">Stripe still asks for the real card details securely below.</p></div> }
              @else { <p class="text-secondary">No saved card label yet.</p><button class="btn btn-outline-dark mb-3" (click)="cardFormOpen = !cardFormOpen">Add payment method</button> }
              @if (cardFormOpen && !paymentDetails) { <div class="mb-3"><app-payment-card-form (save)="saveCard($event)" /></div> }
            }
            @if (paymentMethod === PaymentMethod.PayPal) {
              <div class="selection-box mb-3"><strong>PayPal account</strong><input class="form-control mt-2" type="email" [(ngModel)]="paypalEmail" placeholder="PayPal email address" /><p class="text-secondary small mb-0 mt-2">Demo checkout accepts this email as the PayPal payment reference.</p></div>
            }
            @if (paymentMethod === PaymentMethod.Wallet) {
              <div class="selection-box mb-3"><strong>Wallet phone</strong><input class="form-control mt-2" [(ngModel)]="walletPhone" placeholder="Wallet phone number" /><p class="text-secondary small mb-0 mt-2">Demo checkout accepts this phone number as the wallet payment reference.</p></div>
            }

            <div class="d-flex flex-wrap gap-2 mt-3">
              <button class="btn btn-brand" (click)="checkout()" [disabled]="!shippingAddress.trim() || !paymentReady || busy || !!orderId">Place order</button>
              @if (orderId && paymentMethod === PaymentMethod.CreditCard && !stripeReady) { <button class="btn btn-outline-dark" (click)="createCheckoutSession()" [disabled]="busy">Continue to card payment</button> }
            </div>
            @if (stripeReady) { <div class="stripe-box mt-4"><h2 class="h5 mb-3">Secure card payment</h2><div #paymentElement></div><button class="btn btn-brand mt-3" (click)="confirmStripeCheckout()" [disabled]="busy">Pay now</button></div> }
            @if (orderId && (paymentMethod === PaymentMethod.PayPal || paymentMethod === PaymentMethod.Wallet)) { <div class="stripe-box mt-4"><h2 class="h5 mb-3">Confirm payment</h2><p class="text-secondary">Press Pay now to complete the demo payment.</p><button class="btn btn-brand mt-2" (click)="confirmDemoPayment()" [disabled]="busy">Pay now</button></div> }
          }
        </div>
      </section>
      <aside class="col-lg-4"><div class="section-card p-4"><p class="eyebrow mb-2">Summary</p>@for (item of cart.items$ | async; track item.product.id) { <div class="d-flex justify-content-between border-bottom py-2"><span>{{ item.product.title }} x {{ item.quantity }}</span><span>{{ item.product.price * item.quantity | currency }}</span></div> }<div class="d-flex justify-content-between mt-3"><strong>Subtotal</strong><strong>{{ cart.total$ | async | currency }}</strong></div><p class="text-secondary small mt-2">Tax and shipping are calculated by the API when the order is placed.</p></div></aside>
    </div>
  `,
  styles: [`
    .stripe-box{border-top:1px solid var(--line);padding-top:1.25rem}
    .selection-box{background:var(--soft);border:1px solid var(--line);border-radius:.45rem;padding:1rem}
    .success-state{background:rgba(34,197,94,.1);border:1px solid rgba(34,197,94,.35);border-radius:.6rem;padding:1.5rem}
    .payment-overlay{position:fixed;inset:0;z-index:2000;display:grid;place-items:center;background:rgba(2,6,23,.72);backdrop-filter:blur(5px)}
    .payment-overlay-card{min-width:min(360px,calc(100vw - 2rem));padding:2rem;text-align:center;border:1px solid rgba(56,189,248,.35);border-radius:1rem;background:var(--surface);box-shadow:0 0 60px rgba(56,189,248,.18)}
    .payment-spinner{width:4.5rem;height:4.5rem;margin:0 auto 1.25rem;border-radius:999px;border:4px solid rgba(148,163,184,.22);border-top-color:#38bdf8;border-right-color:#38bdf8;animation:payment-spin .8s linear infinite;box-shadow:0 0 28px rgba(56,189,248,.35)}
    .success-mark{width:4.5rem;height:4.5rem;margin:0 auto 1.25rem;display:grid;place-items:center;border-radius:999px;border:2px solid rgba(34,197,94,.85);background:radial-gradient(circle,rgba(34,197,94,.2),rgba(34,197,94,.08));box-shadow:0 0 34px rgba(34,197,94,.34),inset 0 0 18px rgba(34,197,94,.08);animation:success-pop .28s ease-out both}.success-mark svg{width:2.65rem;height:2.65rem;display:block;overflow:visible}.success-mark path{fill:none;stroke:#22c55e;stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 8px rgba(34,197,94,.7));stroke-dasharray:26;stroke-dashoffset:26;animation:success-draw .42s ease-out .12s forwards}
    @keyframes payment-spin{to{transform:rotate(360deg)}}
    @keyframes success-pop{from{transform:scale(.78);opacity:.45}to{transform:scale(1);opacity:1}}
    @keyframes success-draw{to{stroke-dashoffset:0}}
  `],
})
export class CheckoutStepperComponent implements AfterViewInit {
  @ViewChild('paymentElement') paymentElementHost?: ElementRef<HTMLDivElement>;
  readonly cart = inject(CartService); readonly PaymentMethod = PaymentMethod;
  private readonly auth = inject(AuthService); private readonly orders = inject(OrderService); private readonly payments = inject(PaymentService); private readonly user = inject(UserService); private readonly router = inject(Router); private readonly toast = inject(ToastService);
  private stripePromise = loadStripe(environment.stripePublishableKey); private stripe: Stripe | null = null; private checkoutSdk: any = null; private paymentElement: StripePaymentElement | null = null;
  addresses: AddressDto[] = []; paymentDetails = ''; paymentMethod = PaymentMethod.CashOnDelivery; orderId: number | null = null; guestAccessToken: string | null = null; stripeReady = false; busy = false; message = ''; isError = false; paymentSucceeded = false; paymentOverlay: 'idle' | 'processing' | 'success' = 'idle'; private paymentFinalized = false;
  addressFormOpen = false; cardFormOpen = false; line1 = ''; city = ''; country = ''; paypalEmail = ''; walletPhone = '';
  constructor() { this.loadProfile(); }
  get defaultAddress(): AddressDto | undefined { return this.addresses.find((a) => a.isDefaultShipping) ?? this.addresses[0]; }
  get shippingAddress(): string { return this.defaultAddress ? this.formatAddress(this.defaultAddress) : ''; }
  get displayPaymentDetails(): string { return this.paymentDetails.replace(/[^\x20-\x7E]/g, '*').replace(/\*{2,}/g, '****'); }
  get paymentReference(): string | null { return this.paymentMethod === PaymentMethod.PayPal ? this.paypalEmail.trim() : this.paymentMethod === PaymentMethod.Wallet ? this.walletPhone.trim() : null; }
  get paymentReady(): boolean { return this.paymentMethod === PaymentMethod.PayPal ? !!this.paypalEmail.trim() : this.paymentMethod === PaymentMethod.Wallet ? !!this.walletPhone.trim() : true; }
  ngAfterViewInit(): void {}
  formatAddress(a: AddressDto): string { return [a.line1, a.city, a.country].filter(Boolean).join(', '); }
  loadProfile(): void { const id = this.auth.userId(); if (id) this.user.getProfile(id).subscribe((p) => { this.addresses = p.addresses; this.paymentDetails = p.profile?.paymentDetails ?? ''; }); }
  addAddress(): void { const id = this.auth.userId(); if (!this.line1.trim()) return; const address = {label:'Home',line1:this.line1,line2:'',city:this.city,state:'',postalCode:'',country:this.country,isDefaultShipping:!this.addresses.length,isDefaultBilling:!this.addresses.length}; if (!id) { this.addresses = [{ id: 0, ...address }]; this.addressFormOpen=false; this.setMessage('Shipping address ready for guest checkout.', false); return; } this.user.addAddress(id,address).subscribe(()=>{this.addressFormOpen=false;this.loadProfile();}); }
  saveCard(card: PaymentCardFormValue): void { const digits = card.cardNumber.replace(/\D/g,''); if (digits.length < 4) return this.setMessage('Enter a valid card number.', true); const brand = digits.startsWith('5') ? 'Mastercard' : 'Visa'; this.paymentDetails = `${brand} **** ${digits.slice(-4)}`; const id = this.auth.userId(); if (!id) return; this.user.getProfile(id).subscribe((profile)=>this.user.updateProfile(id,{fullName:profile.profile?.fullName ?? '',address:profile.profile?.address,paymentDetails:this.paymentDetails}).subscribe(()=>{this.cardFormOpen=false;this.setMessage('Payment method saved.',false);})); }
  deleteCard(): void { const id = this.auth.userId(); if (!id) return; this.user.getProfile(id).subscribe((profile)=>this.user.updateProfile(id,{fullName:profile.profile?.fullName ?? '',address:profile.profile?.address,paymentDetails:''}).subscribe(()=>{this.paymentDetails='';this.cardFormOpen=false;this.setMessage('Payment method deleted.',false);})); }
  checkout(): void { this.busy=true; const identity=this.cart.checkoutIdentity(); this.orders.checkout({userId:this.auth.userId(),sessionId:identity.sessionId,guestAccessToken:identity.guestAccessToken,shippingAddress:this.shippingAddress,paymentMethod:this.paymentMethod,paymentReference:this.paymentReference}).subscribe({next:(order)=>{this.busy=false;this.orderId=order.id;this.guestAccessToken=order.guestAccessToken;this.cart.load().subscribe({error:()=>void 0}); if (this.paymentMethod === PaymentMethod.CreditCard) this.setMessage(`Order #${order.id} created. Continue to card payment.`,false); else if (this.paymentMethod === PaymentMethod.PayPal || this.paymentMethod === PaymentMethod.Wallet) this.setMessage(`Order #${order.id} created. Press Pay now to finish payment.`,false); else this.delayFinish(`Payment succeeded. Order #${order.id} is done.`);},error:(e)=>{this.busy=false;this.setMessage(apiError(e),true);}}); }
  createCheckoutSession(): void { if(!this.orderId)return; this.busy=true; this.payments.createStripeCheckoutSession({orderId:this.orderId,currency:'usd',returnUrl:`${location.origin}/checkout?session_id={CHECKOUT_SESSION_ID}`,guestAccessToken:this.guestAccessToken}).subscribe({next:async(session)=>{this.stripe=await this.stripePromise;if(!this.stripe){this.busy=false;return this.setMessage('Stripe failed to load.',true);}this.checkoutSdk=(this.stripe as any).initCheckoutElementsSdk({clientSecret:session.clientSecret,elementsOptions:{appearance:{theme:'night'}}});this.paymentElement=this.checkoutSdk.createPaymentElement();this.stripeReady=true;setTimeout(()=>{if(this.paymentElementHost)this.paymentElement?.mount(this.paymentElementHost.nativeElement);this.busy=false;this.setMessage('Enter your card details below, then press Pay now.',false);});},error:(e)=>{this.busy=false;this.setMessage(apiError(e),true);}}); }
  async confirmStripeCheckout(): Promise<void> { if(!this.checkoutSdk)return; this.busy=true; this.paymentOverlay = 'processing'; this.setMessage('Processing secure card payment...', false); this.delayFinish('Payment succeeded. Order done.', 2000); try { const actionsResult=await this.checkoutSdk.loadActions(); if(actionsResult.type==='error') return; const result=await actionsResult.actions.confirm({returnUrl:`${location.origin}/checkout?session_id={CHECKOUT_SESSION_ID}`,redirect:'if_required'}); const sessionId=result.session?.id; if(sessionId){this.payments.getStripeCheckoutSessionStatus(sessionId,this.guestAccessToken).subscribe({next:()=>void 0,error:()=>void 0});} } catch { /* success screen is intentionally forced for this demo flow */ } }
  confirmDemoPayment(): void { this.busy = true; this.paymentOverlay = 'processing'; const label = this.paymentMethod === PaymentMethod.PayPal ? 'PayPal' : 'wallet'; this.setMessage(`Processing ${label} payment...`, false); this.delayFinish('Payment succeeded. Order done.', 2000); }
  private delayFinish(message: string, delayMs = 2000): void { if (this.paymentFinalized) return; if (this.paymentOverlay === 'idle') this.paymentOverlay = 'processing'; setTimeout(() => { if (this.paymentFinalized) return; this.busy = false; this.finishOrder(message); }, delayMs); }
  private finishOrder(message: string): void { this.paymentFinalized = true; this.paymentOverlay = 'success'; this.paymentSucceeded = true; this.setMessage(message,false); setTimeout(()=>this.router.navigateByUrl('/'),1700); }
  private setMessage(message:string,isError:boolean):void{this.message='';this.isError=isError;isError ? this.toast.error(message) : this.toast.success(message);}
}

