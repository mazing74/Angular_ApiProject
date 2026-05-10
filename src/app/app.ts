import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from '../Components/header/header';
import { Footer } from '../Components/footer/footer';
import { Body } from '../Components/body/body';
import { MasterProduct } from '../Components/master-product/master-product';
@Component({
  selector: 'app-root',
  imports: [RouterOutlet,Body,Header,Footer,MasterProduct],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('angularproject');
}
