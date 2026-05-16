import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from '../Components/header/header';
import { Footer } from '../Components/footer/footer';
import { CartService } from './core/services/cart.service';
import { ToastOutletComponent } from './shared/toast-outlet.component';
import { ThemeService } from './core/services/theme.service';
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, Footer, ToastOutletComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  private readonly cart = inject(CartService);
  private readonly theme = inject(ThemeService);
  protected readonly title = signal('angularproject');

  constructor() {
    this.cart.load().subscribe({ error: () => void 0 });
  }
}
