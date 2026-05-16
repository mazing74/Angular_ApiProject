import { AsyncPipe, CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { switchMap } from 'rxjs';
import { OrderStatus } from '../../core/api.models';
import { OrderService } from '../../core/services/order.service';
import { SellerService } from '../../core/services/seller.service';

@Component({
  selector: 'app-seller-orders',
  imports: [AsyncPipe, CurrencyPipe, FormsModule],
  template: `<section class="section-card p-4"><h1 class="h3 mb-3">Seller orders</h1>@for (order of orders$ | async; track order.id) { <div class="order-row"><div><strong>#{{ order.id }}</strong> - {{ order.totalAmount | currency }}<br><small>Status: {{ statusName(order.status) }} - Payment: {{ order.payment?.paymentStatus }}</small><div class="order-items mt-2">@for (item of order.items; track item.id) { <span class="me-3">{{ item.productName }} x {{ item.quantity }}</span> }</div></div><div class="d-flex gap-2"><select class="form-select form-select-sm" #status><option [value]="OrderStatus.Pending">Pending</option><option [value]="OrderStatus.Processing">Processing</option><option [value]="OrderStatus.Shipped">Shipped</option><option [value]="OrderStatus.Delivered">Delivered</option><option [value]="OrderStatus.Cancelled">Cancelled</option></select><button class="btn btn-sm btn-outline-dark" (click)="update(order.id,+status.value)">Update</button></div></div> } @empty { <p class="text-secondary mb-0">No seller orders yet.</p> }</section>`,
  styles: [`.order-row{align-items:center;border-top:1px solid var(--line);display:flex;justify-content:space-between;gap:1rem;padding:1rem 0}.order-row small,.order-items{color:var(--muted)}`],
})
export class SellerOrdersComponent {
  private readonly seller = inject(SellerService); private readonly orders = inject(OrderService); readonly OrderStatus = OrderStatus;
  orders$ = this.seller.me().pipe(switchMap((seller) => this.seller.getOrders(seller!.id)));
  statusName(status: OrderStatus): string { return OrderStatus[status]; }
  update(id: number, status: number): void { this.orders.updateStatus(id, status as OrderStatus, 'Updated from seller panel.').subscribe(() => this.orders$ = this.seller.me().pipe(switchMap((seller) => this.seller.getOrders(seller!.id)))); }
}
