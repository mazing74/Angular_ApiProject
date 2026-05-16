import { Routes } from '@angular/router';
export const ADMIN_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./admin-dashboard.component').then((m) => m.AdminDashboardComponent) },
  { path: 'users', loadComponent: () => import('./user-management.component').then((m) => m.UserManagementComponent) },
  { path: 'orders', loadComponent: () => import('./master-order-list.component').then((m) => m.MasterOrderListComponent) },
  { path: 'categories', loadComponent: () => import('./category-management.component').then((m) => m.CategoryManagementComponent) },
  { path: 'banners', loadComponent: () => import('./banner-management.component').then((m) => m.BannerManagementComponent) },
  { path: 'sellers', loadComponent: () => import('./seller-approval.component').then((m) => m.SellerApprovalComponent) },
];
