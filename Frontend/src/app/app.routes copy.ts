import { Routes } from '@angular/router';
import { Login } from './login/login';
import { Layout } from './layout/layout';
import { Dashboard } from './dashboard/dashboard';
import { Transfer } from './transfer/transfer';
import { History } from './history/history';
import { AuthGuard } from './auth.guard';
import { Profile } from './profile/profile';

export const routes: Routes = [
  { path: 'login', component: Login },
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  {
    path: '',
    component: Layout,
    canActivate: [AuthGuard],
    children: [
      { path: 'dashboard', component: Dashboard },
      { path: 'transfer', component: Transfer },
      { path: 'history', component: History },
      { path: 'profile', component: Profile },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
