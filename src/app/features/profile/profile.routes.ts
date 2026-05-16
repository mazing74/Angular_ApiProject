import { Routes } from '@angular/router';
import { ProfileLayoutComponent } from './profile-layout.component';
export const PROFILE_ROUTES: Routes = [
  {
    path: '',
    component: ProfileLayoutComponent,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'addresses' },
      { path: 'details', loadComponent: () => import('./profile-editor.component').then((m) => m.ProfileEditorComponent) },
      { path: 'settings', pathMatch: 'full', redirectTo: 'details' },
      { path: 'addresses', loadComponent: () => import('./address-manager.component').then((m) => m.AddressManagerComponent) },
      { path: 'orders', loadComponent: () => import('./order-history.component').then((m) => m.OrderHistoryComponent) },
    ],
  },
];
