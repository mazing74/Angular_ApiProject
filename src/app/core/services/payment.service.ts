import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { CheckoutSessionStatusResponse, CreateCheckoutSessionRequest, CreateCheckoutSessionResponse, CreatePaymentIntentRequest, CreatePaymentIntentResponse, PaymentDto } from '../api.models';

@Injectable({ providedIn: 'root' })
export class PaymentService {
  private readonly http = inject(HttpClient);

  createStripePaymentIntent(body: CreatePaymentIntentRequest) {
    return this.http.post<CreatePaymentIntentResponse>(`${environment.apiBaseUrl}/Payments/stripe/payment-intents`, body);
  }

  createStripeCheckoutSession(body: CreateCheckoutSessionRequest) {
    return this.http.post<CreateCheckoutSessionResponse>(`${environment.apiBaseUrl}/Payments/stripe/checkout-sessions`, body);
  }

  getStripeCheckoutSessionStatus(sessionId: string, guestAccessToken?: string | null) {
    return this.http.get<CheckoutSessionStatusResponse>(`${environment.apiBaseUrl}/Payments/stripe/checkout-sessions/${sessionId}`, {
      params: guestAccessToken ? { guestAccessToken } : {},
    });
  }

  getPayment(orderId: number) {
    return this.http.get<PaymentDto>(`${environment.apiBaseUrl}/Payments/orders/${orderId}`);
  }

  getGuestPayment(orderId: number, guestAccessToken: string) {
    return this.http.get<PaymentDto>(`${environment.apiBaseUrl}/Payments/guest/orders/${orderId}`, { params: { guestAccessToken } });
  }
}
