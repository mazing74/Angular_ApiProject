import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { CheckoutRequest, OrderDto, OrderStatus } from '../api.models';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly http = inject(HttpClient);

  getOrders(userId: number) {
    return this.http.get<OrderDto[]>(`${environment.apiBaseUrl}/Orders`, { params: { userId } });
  }

  checkout(body: CheckoutRequest) {
    return this.http.post<OrderDto>(`${environment.apiBaseUrl}/Orders/checkout`, body);
  }

  updateStatus(id: number, status: OrderStatus, notes?: string) {
    return this.http.patch(`${environment.apiBaseUrl}/Orders/${id}/status`, { status, notes });
  }

  getGuestOrder(id: number, guestAccessToken: string) {
    return this.http.get<OrderDto>(`${environment.apiBaseUrl}/Orders/guest/${id}`, { params: { guestAccessToken } });
  }
}
