import { Routes } from '@angular/router';
export const SELLER_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./vendor-dashboard.component').then((m) => m.VendorDashboardComponent) },
  { path: 'inventory', loadComponent: () => import('./inventory-manager.component').then((m) => m.InventoryManagerComponent) },
  { path: 'orders', loadComponent: () => import('./seller-orders.component').then((m) => m.SellerOrdersComponent) },
  { path: 'products/new', loadComponent: () => import('./product-editor.component').then((m) => m.ProductEditorComponent) },
  { path: 'products/:id/edit', loadComponent: () => import('./product-editor.component').then((m) => m.ProductEditorComponent) },
];

