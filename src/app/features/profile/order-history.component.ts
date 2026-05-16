import { AsyncPipe, CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';
import { OrderDto, OrderStatus } from '../../core/api.models';
import { OrderService } from '../../core/services/order.service';
@Component({
  selector: 'app-order-history',
  imports: [AsyncPipe, CurrencyPipe, DatePipe],
  template: `<section class="section-card p-4"><h2 class="h5 mb-3">Order history</h2>@if (orders$ | async; as orders) { @for (order of orders; track order.id) { <article class="order-row"><div><strong>#{{ order.id }}</strong> — {{ order.totalAmount | currency }}<div class="text-secondary small">{{ order.createdAt | date }} · {{ statusName(order.status) }}</div></div><button class="btn btn-sm btn-outline-dark" (click)="selected = selected?.id === order.id ? null : order">{{ selected?.id === order.id ? 'Hide details' : 'View details' }}</button></article>@if (selected?.id === order.id) { <div class="order-details"><p class="mb-2"><strong>Shipping:</strong> {{ order.shippingAddress }}</p>@for (item of order.items; track item.id) { <div class="d-flex justify-content-between"><span>{{ item.productName }} × {{ item.quantity }}</span><span>{{ item.lineTotal | currency }}</span></div> }</div> } } @empty { <p class="text-secondary mb-0">No orders yet.</p> } }</section>`,
  styles: [`.order-row{align-items:center;border-top:1px solid var(--line);display:flex;justify-content:space-between;gap:1rem;padding:1rem 0}.order-details{background:var(--soft);border-radius:.45rem;margin-bottom:.75rem;padding:1rem}`],
})
export class OrderHistoryComponent {
  private readonly auth = inject(AuthService);
  private readonly orders = inject(OrderService);
  readonly orders$ = this.orders.getOrders(this.auth.userId() ?? 0);
  readonly OrderStatus = OrderStatus;
  selected: OrderDto | null = null;
  statusName(status: OrderStatus): string { return OrderStatus[status]; }
}
