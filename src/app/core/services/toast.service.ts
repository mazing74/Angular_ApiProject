import { Injectable, signal } from '@angular/core';

export type ToastTone = 'success' | 'error' | 'info';
export interface ToastMessage { id: number; text: string; tone: ToastTone; }

@Injectable({ providedIn: 'root' })
export class ToastService {
  private nextId = 0;
  readonly items = signal<ToastMessage[]>([]);
  show(text: string, tone: ToastTone = 'info'): void {
    const id = ++this.nextId;
    this.items.update((items) => [...items, { id, text, tone }]);
    setTimeout(() => this.dismiss(id), 3200);
  }
  success(text: string): void { this.show(text, 'success'); }
  error(text: string): void { this.show(text, 'error'); }
  dismiss(id: number): void { this.items.update((items) => items.filter((item) => item.id !== id)); }
}
