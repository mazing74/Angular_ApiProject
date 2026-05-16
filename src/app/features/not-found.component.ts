import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <section class="section-card not-found-card mx-auto text-center">
      <p class="eyebrow mb-2">404 Not Found</p>
      <h1 class="display-6 fw-bold mb-3">This page drifted out of orbit.</h1>
      <p class="text-secondary mb-4">The page or resource you requested does not exist, was removed, or the link is incorrect.</p>
      <div class="d-flex gap-2 justify-content-center flex-wrap">
        <a routerLink="/" class="btn btn-brand">Go home</a>
        <a routerLink="/store" class="btn btn-outline-dark">Browse store</a>
      </div>
    </section>
  `,
  styles: [`.not-found-card{max-width:680px;padding:clamp(1.5rem,5vw,3rem);margin-top:5vh}`],
})
export class NotFoundComponent {}
