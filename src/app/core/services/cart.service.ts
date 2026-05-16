import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, map, of, tap, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CartDto } from '../api.models';
import { CartItem, Product } from '../models';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly sessionKey = 'commerce_session_id';
  private readonly guestTokenKey = 'commerce_guest_access_token';
  private readonly cartSubject = new BehaviorSubject<CartDto | null>(null);
  private readonly itemsSubject = new BehaviorSubject<CartItem[]>([]);
  readonly cart$ = this.cartSubject.asObservable();
  readonly items$ = this.itemsSubject.asObservable();
  readonly count$ = this.items$.pipe(map((items) => items.reduce((sum, item) => sum + item.quantity, 0)));
  readonly total$ = this.items$.pipe(map((items) => items.reduce((sum, item) => sum + item.product.price * item.quantity, 0)));

  add(product: Product): void {
    this.http.post<CartDto>(`${environment.apiBaseUrl}/Carts/items`, { productId: product.id, quantity: 1, guestAccessToken: this.guestToken() }, { params: this.identityParams() })
      .subscribe((cart) => this.setCart(cart));
  }

  update(productId: number, quantity: number): void {
    if (quantity <= 0) {
      this.remove(productId);
      return;
    }
    this.http.put(`${environment.apiBaseUrl}/Carts/items/${productId}`, { productId, quantity, guestAccessToken: this.guestToken() }, { params: this.identityParams() }).subscribe(() => this.load().subscribe());
  }

  remove(productId: number): void {
    this.http.delete(`${environment.apiBaseUrl}/Carts/items/${productId}`, { params: this.identityParams(true) }).subscribe(() => this.load().subscribe());
  }

  load() {
    return this.http.get<CartDto>(`${environment.apiBaseUrl}/Carts`, { params: this.identityParams(true) }).pipe(tap((cart) => this.setCart(cart)));
  }



  mergeGuestCartAfterLogin(): Observable<CartDto | null> {
    const userId = this.auth.userId();
    const sessionId = localStorage.getItem(this.sessionKey);
    const guestAccessToken = localStorage.getItem(this.guestTokenKey);
    if (!userId || !sessionId || !guestAccessToken) return of<CartDto | null>(null);

    return this.http.post<CartDto>(`${environment.apiBaseUrl}/Carts/merge`, { userId, sessionId, guestAccessToken }).pipe(
      tap((cart) => {
        localStorage.removeItem(this.sessionKey);
        localStorage.removeItem(this.guestTokenKey);
        this.setCart(cart);
      }),
    );
  }

  checkoutIdentity(): { userId?: number; sessionId?: string; guestAccessToken?: string } {
    const userId = this.auth.userId();
    return userId ? { userId } : { sessionId: this.sessionId(), guestAccessToken: this.guestToken() ?? undefined };
  }

  private setCart(cart: CartDto): void {
    this.cartSubject.next(cart);
    if (cart.guestAccessToken) localStorage.setItem(this.guestTokenKey, cart.guestAccessToken);
    this.itemsSubject.next(cart.items.map((item) => ({
      quantity: item.quantity,
      product: {
        id: item.productId,
        title: item.productName ?? 'Product',
        description: '',
        price: item.unitPrice,
        category: '',
        thumbnail: 'https://placehold.co/80x80?text=Item',
        stock: 999,
      },
    })));
  }

  private identityParams(includeGuestToken = false): Record<string, string | number> {
    const userId = this.auth.userId();
    if (userId) return { userId };
    const params: Record<string, string> = { sessionId: this.sessionId() };
    const token = this.guestToken();
    if (includeGuestToken && token) params['guestAccessToken'] = token;
    return params;
  }

  private sessionId(): string {
    let id = localStorage.getItem(this.sessionKey);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(this.sessionKey, id);
    }
    return id;
  }

  private guestToken(): string | null {
    return localStorage.getItem(this.guestTokenKey);
  }
}

