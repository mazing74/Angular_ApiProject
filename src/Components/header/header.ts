import { Component } from '@angular/core';
import { ZoomAndDarkMode } from '../../Directives/zoom-and-dark-mode';

@Component({
  selector: 'app-header',
  imports: [ZoomAndDarkMode],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {}
