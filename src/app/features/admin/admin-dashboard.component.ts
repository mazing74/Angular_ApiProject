import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
@Component({
  selector: 'app-admin-dashboard', imports: [RouterLink],
  template: `<h1 class="h3">Admin dashboard</h1><div class="row g-3 mt-2">@for (link of links; track link.path) { <div class="col-md-4"><a class="admin-card section-card d-block p-4 text-decoration-none" [routerLink]="link.path"><p class="eyebrow mb-2">{{ link.kicker }}</p><h2 class="h5 mb-0">{{ link.label }}</h2></a></div> }</div>`,
  styles: [`.admin-card{color:var(--ink)}.admin-card h2{color:var(--ink)}.admin-card:hover{border-color:var(--brand);transform:translateY(-2px)}`],
})
export class AdminDashboardComponent { links=[{path:'users',label:'Manage users',kicker:'Identity'},{path:'orders',label:'All orders',kicker:'Fulfillment'},{path:'sellers',label:'Seller approval',kicker:'Vendors'},{path:'categories',label:'Categories',kicker:'Catalog'},{path:'banners',label:'Banners',kicker:'CMS'}]; }
