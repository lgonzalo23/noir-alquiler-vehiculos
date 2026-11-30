import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { tokenInterceptor } from '../../interceptors/token-interceptor';
import { Login } from './login';
import { TOKEN_ADMIN } from '../../testing/jwt-prueba';
describe('Login', () => {
  let component: Login;
  let http: HttpTestingController;
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [Login],
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([tokenInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    component = TestBed.createComponent(Login).componentInstance;
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => {
    http.verify();
    localStorage.clear();
  });
  it('muestra 401 y termina la carga', () => {
    component.formulario.setValue({ correo: 'test@noir.com', password: 'mal' });
    component.iniciarSesion();
    http
      .expectOne('https://noir-backend-h8zo.onrender.com/api/auth/login')
      .flush(null, { status: 401, statusText: 'Unauthorized' });
    expect(component.mensajeError()).toBe('Correo o contraseña incorrectos');
    expect(component.cargando()).toBe(false);
  });
  it('redirige ADMIN al panel', () => {
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    component.formulario.setValue({ correo: 'admin@noir.com', password: 'clave' });
    component.iniciarSesion();
    http
      .expectOne('https://noir-backend-h8zo.onrender.com/api/auth/login')
      .flush({ token: TOKEN_ADMIN, correo: 'admin@noir.com', rol: 'ADMIN' });
    http
      .expectOne('https://noir-backend-h8zo.onrender.com/api/auth/me')
      .flush({ id: 1, rol: 'ADMIN', estado: true });
    expect(navegar).toHaveBeenCalledWith(['/admin']);
  });
});
