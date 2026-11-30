import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { tokenInterceptor } from '../../interceptors/token-interceptor';
import { AuthService } from '../../services/auth';
import { Navbar } from './navbar';
import { TOKEN_USER, TOKEN_ADMIN } from '../../testing/jwt-prueba';
describe('Navbar según sesión y rol', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [Navbar],
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([tokenInterceptor])),
        provideHttpClientTesting(),
      ],
    });
  });
  afterEach(() => localStorage.clear());
  it('actualiza los enlaces para visitante, USER, ADMIN y logout', () => {
    const fixture = TestBed.createComponent(Navbar),
      auth = TestBed.inject(AuthService),
      http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Registrarse');
    expect(fixture.nativeElement.textContent).not.toContain('Mi perfil');
    auth.login('user@noir.com', 'clave').subscribe();
    http
      .expectOne('https://noir-backend-h8zo.onrender.com/api/auth/login')
      .flush({ token: TOKEN_USER, correo: 'user@noir.com', rol: 'USER' });
    http.expectOne('https://noir-backend-h8zo.onrender.com/api/auth/me').flush({ id: 2, rol: 'USER', estado: true });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Mi perfil');
    expect(fixture.nativeElement.textContent).not.toContain('Panel administrador');
    expect(fixture.nativeElement.textContent).not.toContain('Registrarse');
    auth.login('admin@noir.com', 'clave').subscribe();
    http
      .expectOne('https://noir-backend-h8zo.onrender.com/api/auth/login')
      .flush({ token: TOKEN_ADMIN, correo: 'admin@noir.com', rol: 'ADMIN' });
    http
      .expectOne('https://noir-backend-h8zo.onrender.com/api/auth/me')
      .flush({ id: 1, rol: 'ADMIN', estado: true });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Panel administrador');
    auth.logout();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Iniciar sesión');
    expect(fixture.nativeElement.textContent).not.toContain('Cerrar sesión');
    http.verify();
  });
});
