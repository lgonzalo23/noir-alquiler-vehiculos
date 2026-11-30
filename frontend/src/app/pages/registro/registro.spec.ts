import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { tokenInterceptor } from '../../interceptors/token-interceptor';
import { Registro } from './registro';
describe('Registro', () => {
  let fixture: ComponentFixture<Registro>;
  let component: Registro;
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Registro],
      providers: [
        provideHttpClient(withInterceptors([tokenInterceptor])),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    });
    fixture = TestBed.createComponent(Registro);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    component.formulario.setValue({
      nombres: 'Ana',
      apellidos: 'NOIR',
      dni: '12345678',
      telefono: '987654321',
      correo: 'ana@noir.com',
      password: 'Noir123*',
      confirmarPassword: 'Noir123*',
    });
  });
  afterEach(() => {
    http.verify();
    fixture.destroy();
    vi.useRealTimers();
  });
  it('no envía datos si las contraseñas no coinciden', () => {
    component.formulario.controls.confirmarPassword.setValue('distinta');
    component.registrar();
    expect(component.formulario.controls.confirmarPassword.touched).toBe(true);
    http.expectNone('https://noir-backend-h8zo.onrender.com/api/registro');
  });
  it('registra con password, muestra éxito y redirige al login', () => {
    vi.useFakeTimers();
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    component.registrar();
    const req = http.expectOne('https://noir-backend-h8zo.onrender.com/api/registro');
    expect(req.request.body.password).toBe('Noir123*');
    expect(req.request.body.rol).toBeUndefined();
    expect(req.request.body.confirmarPassword).toBeUndefined();
    req.flush({ id: 3, rol: 'USER', estado: true });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Cuenta creada correctamente');
    vi.advanceTimersByTime(1200);
    expect(navegar).toHaveBeenCalledWith(['/login']);
  });
  it('muestra un mensaje comprensible cuando el servidor devuelve 500', () => {
    component.registrar();
    http
      .expectOne('https://noir-backend-h8zo.onrender.com/api/registro')
      .flush(
        { error: 'Internal Server Error' },
        { status: 500, statusText: 'Internal Server Error' },
      );
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Ocurrió un error en el servidor');
    expect(component.cargando()).toBe(false);
  });
});
