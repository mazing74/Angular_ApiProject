import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { BannerDto } from '../api.models';

@Injectable({ providedIn: 'root' })
export class BannerService {
  private readonly http = inject(HttpClient);
  getActiveBanners() {
    return this.http.get<BannerDto[]>(`${environment.apiBaseUrl}/Banners`);
  }
}
