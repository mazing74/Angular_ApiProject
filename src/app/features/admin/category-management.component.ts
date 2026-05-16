import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CategoryService } from '../../core/services/category.service';

@Component({
  selector: 'app-category-management',
  imports: [AsyncPipe, FormsModule],
  template: `<section class="section-card p-4"><h1 class="h3 mb-3">Categories</h1><div class="row g-2 mb-4"><div class="col-md-4"><input class="form-control" [(ngModel)]="name" placeholder="Name" /></div><div class="col-md-5"><input class="form-control" [(ngModel)]="description" placeholder="Description" /></div><div class="col-md-3"><input class="form-control" type="number" [(ngModel)]="parentCategoryId" placeholder="Parent ID" /></div></div><button class="btn btn-brand mb-4" (click)="create()">Create category</button>@for (category of categories$ | async; track category.id) { <div class="border-top py-2">#{{ category.id }} {{ category.name }} <span class="text-secondary">{{ category.description }}</span></div> }</section>`,
})
export class CategoryManagementComponent {
  private readonly categories = inject(CategoryService);
  categories$ = this.categories.getCategories();
  name = '';
  description = '';
  parentCategoryId: number | null = null;
  create(): void {
    this.categories.createCategory({ name: this.name, description: this.description, parentCategoryId: this.parentCategoryId }).subscribe(() => {
      this.name = '';
      this.description = '';
      this.parentCategoryId = null;
      this.categories$ = this.categories.getCategories();
    });
  }
}
