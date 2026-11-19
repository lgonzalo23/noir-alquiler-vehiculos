import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './services/auth';
export const authGuard: CanActivateFn = () => {
  if (inject(AuthService).estaAutenticado()) {
    return true;
  }
  return inject(Router).createUrlTree(['/login']);
};
export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService),
    router = inject(Router);
  if (!auth.estaAutenticado()) {
    return router.createUrlTree(['/login']);
  }
  return auth.esAdmin() || router.createUrlTree(['/'], { queryParams: { acceso: 'denegado' } });
};
