import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { catchError, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { OrderDto, ProductDto, SellerDto, SellerRequest } from '../api.models';

@Injectable({ providedIn: 'root' })
export class SellerService {
  private readonly http = inject(HttpClient);

  me() {
    return this.http.get<SellerDto>(`${environment.apiBaseUrl}/Sellers/me`).pipe(catchError(() => of(null)));
  }

  register(body: SellerRequest) {
    return this.http.post<SellerDto>(`${environment.apiBaseUrl}/Sellers`, body);
  }

  getProducts(sellerId: number) {
    return this.http.get<ProductDto[]>(`${environment.apiBaseUrl}/Sellers/${sellerId}/products`);
  }

  getOrders(sellerId: number) {
    return this.http.get<OrderDto[]>(`${environment.apiBaseUrl}/Sellers/${sellerId}/orders`);
  }
}
