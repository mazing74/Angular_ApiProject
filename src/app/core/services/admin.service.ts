import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { BannerDto, BannerRequest, OrderDto, SellerDto, UserDto } from '../api.models';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly http = inject(HttpClient);

  getUsers() {
    return this.http.get<UserDto[]>(`${environment.apiBaseUrl}/Admin/users`);
  }

  suspendUser(id: number, suspended: boolean) {
    return this.http.patch(`${environment.apiBaseUrl}/Admin/users/${id}/suspend`, null, { params: { suspended } });
  }

  activateUser(id: number) {
    return this.http.patch(`${environment.apiBaseUrl}/Admin/users/${id}/activate`, null);
  }

  deleteUser(id: number) {
    return this.http.delete(`${environment.apiBaseUrl}/Admin/users/${id}`);
  }

  approveSeller(id: number, approved: boolean) {
    return this.http.patch(`${environment.apiBaseUrl}/Admin/sellers/${id}/approve`, null, { params: { approved } });
  }

  getSellers() {
    return this.http.get<SellerDto[]>(`${environment.apiBaseUrl}/Admin/sellers`);
  }

  getOrders() {
    return this.http.get<OrderDto[]>(`${environment.apiBaseUrl}/Admin/orders`);
  }

  getBanners() {
    return this.http.get<BannerDto[]>(`${environment.apiBaseUrl}/Admin/banners`);
  }

  createBanner(body: BannerRequest) {
    return this.http.post<BannerDto>(`${environment.apiBaseUrl}/Admin/banners`, body);
  }
}
