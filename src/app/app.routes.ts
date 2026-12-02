import { Routes } from '@angular/router';
import { Landing } from './pages/landing/landing';
import { Login } from './pages/login/login';
import { Register } from './pages/register/register';
import { Profile } from './pages/profile/profile';
import { Dashboard } from './pages/dashboard/dashboard';
import { Equipment } from './pages/equipment/equipment';
import { EquipmentForm } from './pages/equipment-form/equipment-form';
import { Reservations } from './pages/reservations/reservations';
import { Calendar } from './pages/calendar/calendar';
import { Admin } from './pages/admin/admin';
import { authGuard } from './guards/auth-guard';
import { adminGuard } from './guards/admin-guard';
import { NotFound } from './pages/not-found/not-found';



export const routes: Routes = [
  { path: '', component: Landing, pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  { path: 'profile', component: Profile, canActivate: [authGuard] },
  { path: 'dashboard', component: Dashboard, canActivate: [authGuard] },
  { path: 'equipment', component: Equipment, canActivate: [authGuard] },
  { path: 'equipment/new', component: EquipmentForm, canActivate: [authGuard, adminGuard] },
  { path: 'equipment/:id/edit', component: EquipmentForm, canActivate: [authGuard, adminGuard] },
  { path: 'reservations', component: Reservations, canActivate: [authGuard] },
  { path: 'calendar', component: Calendar, canActivate: [authGuard] },
  { path: 'admin', component: Admin, canActivate: [authGuard, adminGuard] },
  { path: '**', component: NotFound },
];