import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { tokenInterceptor } from '../interceptors/token-interceptor';
import { AuthService } from './auth';
import { UsuarioService } from './usuario';
import { TOKEN_ADMIN } from '../testing/jwt-prueba';
describe('UsuarioService', () => {
  it('usa PUT usuarios con JWT y password vacío para conservar la clave', () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([tokenInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    const auth = TestBed.inject(AuthService),
      http = TestBed.inject(HttpTestingController),
      service = TestBed.inject(UsuarioService);
    auth.login('admin@noir.com', 'clave').subscribe();
    http
      .expectOne('https://noir-backend-h8zo.onrender.com/api/auth/login')
      .flush({ token: TOKEN_ADMIN, correo: 'admin@noir.com', rol: 'ADMIN' });
    http
      .expectOne('https://noir-backend-h8zo.onrender.com/api/auth/me')
      .flush({ id: 1, correo: 'admin@noir.com', rol: 'ADMIN', estado: true });
    const datos = {
      nombres: 'Ana',
      apellidos: 'NOIR',
      dni: '12345678',
      telefono: '987654321',
      correo: 'ana@noir.com',
      password: '',
      rol: 'USER' as const,
      estado: false,
    };
    service.actualizar(2, datos).subscribe();
    const req = http.expectOne('https://noir-backend-h8zo.onrender.com/api/usuarios/2');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(datos);
    expect(req.request.headers.get('Authorization')).toBe('Bearer ' + TOKEN_ADMIN);
    req.flush({ ...datos, id: 2 });
    http.verify();
    auth.logout();
  });
});
