import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CategoryDto } from '../../core/api.models';
@Component({
  selector: 'app-category-sidebar',
  template: `<div class="section-card p-3"><p class="eyebrow mb-2">Browse</p><h2 class="h5 mb-3">Categories</h2><div class="d-grid gap-2"><button class="category-chip" (click)="categoryChange.emit('all')">All products</button>@for (category of categories; track category.id) { <button class="category-chip" (click)="categoryChange.emit(category.id.toString())">{{ category.name }}</button> }</div></div>`,
  styles: [`.category-chip{background:var(--surface-2);border:1px solid var(--line);border-radius:.35rem;color:var(--ink);padding:.7rem .9rem;text-align:left;transition:.2s ease}.category-chip:hover{background:var(--soft);border-color:var(--brand);box-shadow:0 0 18px var(--glow);color:var(--brand);transform:translateX(2px)}`],
})
export class CategorySidebarComponent {
  @Input({ required: true }) categories: CategoryDto[] = [];
  @Output() readonly categoryChange = new EventEmitter<string>();
}
