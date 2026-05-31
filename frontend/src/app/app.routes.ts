import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent) },
  { path: 'register', loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent) },
  { path: 'forgot-password', loadComponent: () => import('./features/auth/forgot-password/forgot-password.component').then(m => m.ForgotPasswordComponent) },
  { path: 'dashboard', loadComponent: () => import('./features/client/dashboard/dashboard.component').then(m => m.DashboardComponent), canActivate: [authGuard] },
  { path: 'calendar', loadComponent: () => import('./features/client/calendar/calendar.component').then(m => m.CalendarComponent), canActivate: [authGuard] },
  { path: 'booking', loadComponent: () => import('./features/client/booking/booking.component').then(m => m.BookingComponent), canActivate: [authGuard] },
  { path: 'history', loadComponent: () => import('./features/client/history/history.component').then(m => m.HistoryComponent), canActivate: [authGuard] },
  { path: 'reviews', loadComponent: () => import('./features/client/reviews/reviews.component').then(m => m.ReviewsComponent), canActivate: [authGuard] },
  { path: 'admin', canActivate: [authGuard, adminGuard], children: [
    { path: 'dashboard', loadComponent: () => import('./features/admin/dashboard/dashboard.component').then(m => m.AdminDashboardComponent) },
    { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
  ]},
  { path: '**', redirectTo: '/login' }
];