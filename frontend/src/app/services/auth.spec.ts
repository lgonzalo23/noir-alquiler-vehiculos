import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { tokenInterceptor } from '../interceptors/token-interceptor';
import { UsuarioDTO } from '../models';
import { AuthService } from './auth';
import { jwtPrueba, TOKEN_ADMIN, TOKEN_USER } from '../testing/jwt-prueba';
const usuario: UsuarioDTO = {
  id: 1,
  nombres: 'Prueba',
  apellidos: 'NOIR',
  dni: '12345678',
  telefono: '987654321',
  correo: 'test@noir.com',
  rol: 'USER',
  estado: true,
};
describe('AuthService JWT', () => {
  let auth: AuthService;
  let http: HttpTestingController;
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([tokenInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    auth = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => {
    http.verify();
    localStorage.clear();
  });
  it('inicia sesión con POST login y consulta el perfil con Bearer', () => {
    auth.login(usuario.correo, 'clave').subscribe();
    const login = http.expectOne('https://noir-backend-h8zo.onrender.com/api/auth/login');
    expect(login.request.method).toBe('POST');
    expect(login.request.body).toEqual({ correo: usuario.correo, password: 'clave' });
    login.flush({ token: TOKEN_USER, correo: usuario.correo, rol: 'USER' });
    const req = http.expectOne('https://noir-backend-h8zo.onrender.com/api/auth/me');
    expect(req.request.method).toBe('GET');
    expect(req.request.headers.get('Authorization')).toBe('Bearer ' + TOKEN_USER);
    req.flush(usuario);
    expect(auth.estaAutenticado()).toBe(true);
    expect(auth.esAdmin()).toBe(false);
    expect(auth.obtenerUsuario()).toEqual(usuario);
    const sesion = JSON.parse(localStorage.getItem('noir.jwt.session')!);
    expect(sesion.token).toBe(TOKEN_USER);
    expect(sesion.password).toBeUndefined();
    expect(sesion.rol).toBe('USER');
    auth.logout();
    expect(auth.estaAutenticado()).toBe(false);
    expect(localStorage.getItem('noir.jwt.session')).toBeNull();
  });
  it('no crea sesión cuando recibe 401', () => {
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate');
    auth.login(usuario.correo, 'mal').subscribe({ error: () => {} });
    http
      .expectOne('https://noir-backend-h8zo.onrender.com/api/auth/login')
      .flush(null, { status: 401, statusText: 'Unauthorized' });
    expect(auth.estaAutenticado()).toBe(false);
    expect(navegar).not.toHaveBeenCalled();
  });
  it('detecta cuando un JWT vence durante la sesión', () => {
    const ahora = Date.now();
    auth.guardarSesion({
      token: jwtPrueba(ahora / 1000 + 10),
      correo: usuario.correo,
      rol: 'USER',
    });
    expect(auth.estaAutenticado()).toBe(true);
    const tiempo = vi.spyOn(Date, 'now').mockReturnValue(ahora + 10_000);
    try {
      expect(auth.obtenerToken()).toBeNull();
      expect(auth.estaAutenticado()).toBe(false);
      expect(auth.obtenerRol()).toBeNull();
    } finally {
      tiempo.mockRestore();
    }
  });
  it('borra la sesión y redirige una vez ante dos respuestas 401', () => {
    const router = TestBed.inject(Router);
    vi.spyOn(router, 'url', 'get').mockReturnValue('/perfil');
    const navegar = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    auth.guardarSesion({ token: TOKEN_USER, correo: usuario.correo, rol: 'USER' });
    auth.consultarMe().subscribe({ error: () => {} });
    auth.consultarMe().subscribe({ error: () => {} });
    for (const peticion of http.match('https://noir-backend-h8zo.onrender.com/api/auth/me')) {
      peticion.flush(null, { status: 401, statusText: 'Unauthorized' });
    }
    expect(navegar).toHaveBeenCalledExactlyOnceWith(['/login']);
    expect(auth.estaAutenticado()).toBe(false);
    expect(localStorage.getItem('noir.jwt.session')).toBeNull();
  });
  it('conserva una sesión nueva ante un 401 tardío de la anterior', () => {
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate');
    auth.guardarSesion({ token: TOKEN_USER, correo: usuario.correo, rol: 'USER' });
    auth.consultarMe().subscribe({ error: () => {} });
    auth.guardarSesion({ token: TOKEN_ADMIN, correo: 'admin@noir.com', rol: 'ADMIN' });
    http
      .expectOne('https://noir-backend-h8zo.onrender.com/api/auth/me')
      .flush(null, { status: 401, statusText: 'Unauthorized' });
    expect(auth.esAdmin()).toBe(true);
    expect(navegar).not.toHaveBeenCalled();
  });
  it('registra públicamente con password y sin rol ni Authorization', () => {
    const { id, rol, estado, ...datos } = usuario;
    auth.registrar({ ...datos, password: 'clave' }).subscribe();
    const req = http.expectOne('https://noir-backend-h8zo.onrender.com/api/registro');
    expect(req.request.method).toBe('POST');
    expect(req.request.body.password).toBe('clave');
    expect(req.request.body.rol).toBeUndefined();
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush(usuario);
  });
});
