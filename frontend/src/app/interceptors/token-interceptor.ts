import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { PRIMARY_OUTLET, Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { API_URL } from '../api-url';
import { AuthService } from '../services/auth';

export const tokenInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(`${API_URL}/`)) {
    return next(req);
  }

  const recurso = req.url.slice(API_URL.length + 1);
  const seccion = recurso.split('/')[0];
  const catalogoPublico =
    req.method === 'GET' && ['vehiculos', 'categorias', 'modelos'].includes(seccion);
  if (catalogoPublico || recurso === 'auth/login' || recurso === 'registro') {
    return next(req);
  }

  const auth = inject(AuthService);
  const router = inject(Router);
  const token = auth.obtenerToken();
  return next(token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req).pipe(
    catchError((error: unknown) => {
      if (
        error instanceof HttpErrorResponse &&
        error.status === 401 &&
        auth.invalidarSesion(token)
      ) {
        const pagina = router.parseUrl(router.url).root.children[PRIMARY_OUTLET]?.segments[0]?.path;
        if (pagina === 'perfil' || pagina === 'reservas' || pagina === 'admin') {
          void router.navigate(['/login']);
        }
      }
      return throwError(() => error);
    }),
  );
};
