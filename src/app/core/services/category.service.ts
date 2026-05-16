import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { CategoryDto } from '../api.models';

@Injectable({ providedIn: 'root' })
export class CategoryService {
  private readonly http = inject(HttpClient);

  getCategories() {
    return this.http.get<CategoryDto[]>(`${environment.apiBaseUrl}/Categories`);
  }

  createCategory(body: { name: string; description?: string | null; parentCategoryId?: number | null }) {
    return this.http.post<CategoryDto>(`${environment.apiBaseUrl}/Categories`, body);
  }
}
