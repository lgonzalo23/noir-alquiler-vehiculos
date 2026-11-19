import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  provideRouter,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { adminGuard, authGuard } from './guards';
import { AuthService } from './services/auth';
describe('Protección de rutas', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClient()] });
  });
  afterEach(() => localStorage.clear());
  function destino(guard: typeof adminGuard) {
    return TestBed.runInInjectionContext(() =>
      guard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );
  }
  it('redirige visitante al login en perfil y admin', () => {
    expect(TestBed.inject(Router).serializeUrl(destino(adminGuard) as UrlTree)).toBe('/login');
    expect(TestBed.inject(Router).serializeUrl(destino(authGuard) as UrlTree)).toBe('/login');
  });
  it('deniega panel a USER', () => {
    vi.spyOn(TestBed.inject(AuthService), 'estaAutenticado').mockReturnValue(true);
    expect(TestBed.inject(Router).serializeUrl(destino(adminGuard) as UrlTree)).toBe(
      '/?acceso=denegado',
    );
  });
  it('permite ADMIN', () => {
    const auth = TestBed.inject(AuthService);
    vi.spyOn(auth, 'estaAutenticado').mockReturnValue(true);
    vi.spyOn(auth, 'esAdmin').mockReturnValue(true);
    expect(destino(adminGuard)).toBe(true);
  });
});
