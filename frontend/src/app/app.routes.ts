import { Routes } from '@angular/router';
import { adminGuard, authGuard } from './guards';
import { AdminUsuarios } from './pages/admin-usuarios/admin-usuarios';
import { Inicio } from './pages/inicio/inicio';
import { Login } from './pages/login/login';
import { MisReservas } from './pages/mis-reservas/mis-reservas';
import { Perfil } from './pages/perfil/perfil';
import { Registro } from './pages/registro/registro';
import { Vehiculos } from './pages/vehiculos/vehiculos';
export const routes: Routes = [
  { path: '', component: Inicio, pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'registro', component: Registro },
  { path: 'perfil', component: Perfil, canActivate: [authGuard] },
  { path: 'reservas', component: MisReservas, canActivate: [authGuard] },
  { path: 'vehiculos', component: Vehiculos },
  { path: 'admin', component: AdminUsuarios, canActivate: [adminGuard] },
  { path: 'admin/usuarios', redirectTo: 'admin', pathMatch: 'full' },
  { path: '**', redirectTo: '' },
];
