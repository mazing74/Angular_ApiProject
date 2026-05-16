import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AddressRequest, ProductDto, ProfileRequest, UserDto } from '../api.models';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly http = inject(HttpClient);
  readonly wishlistVersion = signal(0);

  getProfile(userId: number) {
    return this.http.get<UserDto>(`${environment.apiBaseUrl}/Users/${userId}/profile`);
  }

  updateProfile(userId: number, body: ProfileRequest) {
    return this.http.put(`${environment.apiBaseUrl}/Users/${userId}/profile`, body);
  }

  addAddress(userId: number, address: AddressRequest) {
    return this.http.post(`${environment.apiBaseUrl}/Users/${userId}/addresses`, address);
  }

  setDefaultShippingAddress(userId: number, addressId: number) {
    return this.http.patch(`${environment.apiBaseUrl}/Users/${userId}/addresses/${addressId}/default-shipping`, {});
  }

  deleteAddress(userId: number, addressId: number) {
    return this.http.delete(`${environment.apiBaseUrl}/Users/${userId}/addresses/${addressId}`);
  }

  addToWishlist(userId: number, productId: number) {
    return this.http.post(`${environment.apiBaseUrl}/Users/${userId}/wishlist/${productId}`, {}).pipe(
      tap(() => this.wishlistVersion.update((value) => value + 1)),
    );
  }

  getWishlist(userId: number) {
    return this.http.get<ProductDto[]>(`${environment.apiBaseUrl}/Users/${userId}/wishlist`);
  }

  removeFromWishlist(userId: number, productId: number) {
    return this.http.delete(`${environment.apiBaseUrl}/Users/${userId}/wishlist/${productId}`).pipe(
      tap(() => this.wishlistVersion.update((value) => value + 1)),
    );
  }
}

