import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { tokenInterceptor } from '../../interceptors/token-interceptor';
import { AuthService } from '../../services/auth';
import { Perfil } from './perfil';
import { TOKEN_USER } from '../../testing/jwt-prueba';
describe('Perfil', () => {
  it('consulta me y presenta sus datos', () => {
    TestBed.configureTestingModule({
      imports: [Perfil],
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([tokenInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    const fixture = TestBed.createComponent(Perfil),
      http = TestBed.inject(HttpTestingController);
    http.expectOne('https://noir-backend-h8zo.onrender.com/api/auth/me').flush({
      id: 2,
      nombres: 'Ana',
      apellidos: 'NOIR',
      dni: '12345678',
      telefono: '987654321',
      correo: 'ana@noir.com',
      rol: 'USER',
      estado: true,
    });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('ana@noir.com');
    http.verify();
  });
});

describe('Edición de Perfil', () => {
  const usuario = {
    id: 2,
    nombres: 'Ana',
    apellidos: 'NOIR',
    dni: '12345678',
    telefono: '987654321',
    correo: 'ana@noir.com',
    rol: 'USER' as const,
    estado: true,
  };
  let fixture: ComponentFixture<Perfil>;
  let http: HttpTestingController;
  let auth: AuthService;
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [Perfil],
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([tokenInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    auth = TestBed.inject(AuthService);
    auth.login(usuario.correo, 'clave').subscribe();
    http
      .expectOne('https://noir-backend-h8zo.onrender.com/api/auth/login')
      .flush({ token: TOKEN_USER, correo: 'ana@noir.com', rol: 'USER' });
    http.expectOne('https://noir-backend-h8zo.onrender.com/api/auth/me').flush(usuario);
    fixture = TestBed.createComponent(Perfil);
    http.expectOne('https://noir-backend-h8zo.onrender.com/api/auth/me').flush(usuario);
  });
  afterEach(() => {
    http.verify();
    fixture.destroy();
    localStorage.clear();
  });
  it('envía solo los tres campos permitidos con JWT y actualiza la sesión', () => {
    const perfil = fixture.componentInstance;
    perfil.editar();
    perfil.formulario.setValue({ nombres: 'Ana María', apellidos: 'Nuevo', telefono: '999888777' });
    perfil.guardar();
    const req = http.expectOne('https://noir-backend-h8zo.onrender.com/api/auth/me');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({
      nombres: 'Ana María',
      apellidos: 'Nuevo',
      telefono: '999888777',
    });
    expect(req.request.headers.get('Authorization')).toBe('Bearer ' + TOKEN_USER);
    req.flush({ ...usuario, ...perfil.formulario.getRawValue() });
    fixture.detectChanges();
    expect(auth.obtenerUsuario()?.nombres).toBe('Ana María');
    expect(perfil.editando()).toBe(false);
    expect(fixture.nativeElement.textContent).toContain('Perfil actualizado correctamente.');
  });
  it('muestra solo los campos editables en el modal y los datos de lectura en la tarjeta', () => {
    fixture.componentInstance.editar();
    fixture.detectChanges();
    const pantalla: HTMLElement = fixture.nativeElement;
    const campos = Array.from(pantalla.querySelectorAll<HTMLInputElement>('dialog form input'));
    expect(campos.map((campo) => campo.name)).toEqual(['nombres', 'apellidos', 'telefono']);
    const tarjeta = pantalla.querySelector('.perfil-tarjeta');
    expect(tarjeta?.textContent).toContain(usuario.dni);
    expect(tarjeta?.textContent).toContain(usuario.correo);
  });
  it('rechaza teléfono inválido antes de llamar al backend', () => {
    fixture.componentInstance.editar();
    fixture.componentInstance.formulario.controls.telefono.setValue('123');
    fixture.componentInstance.guardar();
    http.expectNone('https://noir-backend-h8zo.onrender.com/api/auth/me');
    expect(fixture.componentInstance.error()).toContain('9 dígitos');
  });
  it('conserva el formulario y muestra error ante 403', () => {
    fixture.componentInstance.editar();
    fixture.componentInstance.guardar();
    http
      .expectOne('https://noir-backend-h8zo.onrender.com/api/auth/me')
      .flush(null, { status: 403, statusText: 'Forbidden' });
    expect(fixture.componentInstance.editando()).toBe(true);
    expect(fixture.componentInstance.guardando()).toBe(false);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('No tienes permisos');
  });
});
