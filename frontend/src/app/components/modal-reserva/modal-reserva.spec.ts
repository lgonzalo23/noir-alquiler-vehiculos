import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { API_URL } from '../../api-url';
import { routes } from '../../app.routes';
import { tokenInterceptor } from '../../interceptors/token-interceptor';
import { AuthService } from '../../services/auth';
import { Login } from '../../pages/login/login';
import { ModalReserva } from './modal-reserva';
import { jwtPrueba, TOKEN_USER } from '../../testing/jwt-prueba';

const modelo = {
  id: 7,
  marca: 'Toyota',
  modelo: 'RAV4',
  cantidadUnidades: 2,
  precioDia: 180,
  categoriaNombre: 'SUV',
};

function configurar() {
  TestBed.configureTestingModule({
    providers: [
      provideRouter(routes),
      provideHttpClient(withInterceptors([tokenInterceptor])),
      provideHttpClientTesting(),
    ],
  });
  return TestBed.inject(HttpTestingController);
}

function abrirReserva(harness: RouterTestingHarness) {
  harness.routeNativeElement?.querySelector<HTMLButtonElement>('article button')?.click();
  harness.detectChanges();
}

describe('Modales de reservas', () => {
  it('cierra Nueva reserva con Escape y abre Mis reservas como página independiente', async () => {
    const http = configurar();
    const auth = TestBed.inject(AuthService);
    auth.guardarSesion({ token: TOKEN_USER, correo: 'user@noir.com', rol: 'USER' });
    try {
      const harness = await RouterTestingHarness.create('/vehiculos?marca=Toyota');
      http.expectOne(`${API_URL}/categorias`).flush([]);
      http.expectOne(`${API_URL}/modelos`).flush([modelo]);
      harness.detectChanges();
      const catalogo = harness.routeNativeElement;

      abrirReserva(harness);
      http.expectNone(`${API_URL}/modelos/7`);
      expect(harness.routeNativeElement).toBe(catalogo);
      expect(catalogo?.querySelector('dialog h1')?.textContent).toBe('Nueva reserva');
      expect(catalogo?.querySelector('dialog h2')?.textContent).toContain('Toyota RAV4');

      catalogo?.querySelector('dialog')?.dispatchEvent(new Event('cancel', { cancelable: true }));
      await harness.fixture.whenStable();
      harness.detectChanges();
      expect(TestBed.inject(Router).url).toBe('/vehiculos?marca=Toyota');
      expect(catalogo?.querySelector('dialog')).toBeNull();
      expect(catalogo?.querySelector<HTMLInputElement>('#marcaPublica')?.value).toBe('Toyota');

      abrirReserva(harness);
      catalogo?.querySelector<HTMLButtonElement>('dialog .btn-close')?.click();
      harness.detectChanges();
      expect(catalogo?.querySelector('dialog')).toBeNull();

      await harness.navigateByUrl('/reservas');
      http.expectOne(`${API_URL}/auth/me`).flush({ id: 2 });
      http.expectOne(`${API_URL}/reservas/usuario/2`).flush([
        {
          id: 4,
          vehiculoId: 18,
          modeloVehiculoId: 7,
          vehiculoPlaca: 'SUV-301',
          vehiculoMarca: 'Toyota',
          vehiculoModelo: 'RAV4',
          fechaInicio: '2027-01-05',
          fechaFin: '2027-01-07',
          costoEstimado: 360,
          estado: 'PENDIENTE',
        },
      ]);
      http.expectOne(API_URL + '/modelos').flush([{ id: 7, imagenUrl: '/imagenes/auto-suv.jpg' }]);
      harness.detectChanges();
      expect(harness.routeNativeElement?.querySelector('article img')?.getAttribute('src')).toBe(
        '/imagenes/auto-suv.jpg',
      );
      expect(harness.routeNativeElement).not.toBe(catalogo);
      expect(harness.routeNativeElement?.querySelector('main h1')?.textContent).toBe(
        'Mis reservas',
      );
      expect(harness.routeNativeElement?.querySelector('dialog')).toBeNull();
      expect(harness.routeNativeElement?.textContent).toContain('SUV-301');
      http.verify();
    } finally {
      auth.logout();
    }
  });
  it('valida las fechas, envía el modelo y muestra el costo devuelto por la API', () => {
    const http = configurar();
    const auth = TestBed.inject(AuthService);
    auth.guardarSesion({ token: TOKEN_USER, correo: 'user@noir.com', rol: 'USER' });
    try {
      const fixture = TestBed.createComponent(ModalReserva);
      fixture.componentRef.setInput('modelo', modelo);
      fixture.detectChanges();
      const componente = fixture.componentInstance;

      componente.formulario.setValue({ fechaInicio: '2000-01-05', fechaFin: '2000-01-07' });
      componente.guardar();
      expect(componente.formulario.hasError('inicioPasado')).toBe(true);
      expect(componente.formulario.hasError('finPasado')).toBe(true);
      expect(componente.estimacion).toBeNull();
      http.expectNone({ method: 'POST', url: API_URL + '/reservas' });

      componente.formulario.setValue({ fechaInicio: '2027-01-05', fechaFin: '2027-01-05' });
      componente.guardar();
      expect(componente.formulario.hasError('ordenFechas')).toBe(true);
      expect(componente.estimacion).toBeNull();
      http.expectNone({ method: 'POST', url: API_URL + '/reservas' });

      componente.formulario.controls.fechaFin.setValue('2027-01-07');
      fixture.detectChanges();
      expect(componente.estimacion).toEqual({ dias: 2, total: 360 });
      expect(fixture.nativeElement.textContent).toContain('360.00');
      http.expectNone({ method: 'POST', url: API_URL + '/reservas' });
      componente.guardar();
      const req = http.expectOne({ method: 'POST', url: `${API_URL}/reservas` });
      componente.guardar();
      const cerrado = vi.fn();
      componente.cerrado.subscribe(cerrado);
      fixture.detectChanges();
      const dialogo: HTMLDialogElement = fixture.nativeElement.querySelector('dialog');
      dialogo.dispatchEvent(new Event('cancel', { cancelable: true }));
      expect(cerrado).not.toHaveBeenCalled();
      expect(dialogo.querySelector<HTMLButtonElement>('.btn-close')?.disabled).toBe(true);
      http.expectNone({ method: 'POST', url: API_URL + '/reservas' });
      expect(req.request.headers.get('Authorization')).toBe('Bearer ' + TOKEN_USER);
      expect(req.request.body).toEqual({
        modeloVehiculoId: 7,
        fechaInicio: '2027-01-05',
        fechaFin: '2027-01-07',
      });
      req.flush({ id: 9, vehiculoPlaca: 'SUV-301', costoEstimado: 315, estado: 'PENDIENTE' });
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent).toContain('Reserva registrada correctamente');
      expect(fixture.nativeElement.textContent).toContain('315.00');
      expect(fixture.nativeElement.textContent).toContain('SUV-301 · PENDIENTE');
      expect(fixture.nativeElement.querySelector('a[href="/reservas"]')).not.toBeNull();
      componente.guardar();
      http.expectNone({ method: 'POST', url: API_URL + '/reservas' });
      http.verify();
    } finally {
      auth.logout();
    }
  });

  it('retoma el modelo y conserva filtros si el JWT vence antes de alquilar', async () => {
    const http = configurar();
    const auth = TestBed.inject(AuthService);
    auth.logout();
    try {
      const harness = await RouterTestingHarness.create('/vehiculos?marca=Toyota');
      const ahora = Date.now();
      auth.guardarSesion({
        token: jwtPrueba(ahora / 1000 + 10),
        correo: 'user@noir.com',
        rol: 'USER',
      });
      http.expectOne(API_URL + '/categorias').flush([]);
      http.expectOne(API_URL + '/modelos').flush([modelo]);
      harness.detectChanges();
      const tiempo = vi.spyOn(Date, 'now').mockReturnValue(ahora + 10_000);
      try {
        abrirReserva(harness);
      } finally {
        tiempo.mockRestore();
      }
      await harness.fixture.whenStable();

      const router = TestBed.inject(Router);
      expect(router.url).toBe('/login?vehiculo=7&marca=Toyota');
      const login = harness.routeDebugElement?.componentInstance as Login;
      login.formulario.setValue({ correo: 'user@noir.com', password: 'clave' });
      login.iniciarSesion();
      http.expectOne(API_URL + '/auth/login').flush({
        token: TOKEN_USER,
        correo: 'user@noir.com',
        rol: 'USER',
      });
      http.expectOne(API_URL + '/auth/me').flush({ id: 2 });
      await harness.fixture.whenStable();

      http.expectOne(API_URL + '/categorias').flush([]);
      http.expectOne(API_URL + '/modelos').flush([modelo]);
      await harness.fixture.whenStable();
      harness.detectChanges();
      expect(router.url).toBe('/vehiculos?marca=Toyota');
      expect(harness.routeNativeElement?.querySelector('dialog h2')?.textContent).toContain(
        'Toyota RAV4',
      );
      http.verify();
    } finally {
      auth.logout();
    }
  });

  it('conserva el modelo si la API responde 401 al intentar reservar', async () => {
    const http = configurar();
    const auth = TestBed.inject(AuthService);
    auth.guardarSesion({ token: TOKEN_USER, correo: 'user@noir.com', rol: 'USER' });
    try {
      const harness = await RouterTestingHarness.create('/vehiculos?marca=Toyota');
      http.expectOne(API_URL + '/categorias').flush([]);
      http.expectOne(API_URL + '/modelos').flush([modelo]);
      harness.detectChanges();
      abrirReserva(harness);
      const dialogo = harness.routeDebugElement!.query(By.directive(ModalReserva))
        .componentInstance as ModalReserva;
      const hoy = dialogo.fechaMinima;
      const siguiente = new Date(Date.parse(hoy + 'T00:00:00Z') + 86_400_000)
        .toISOString()
        .slice(0, 10);
      dialogo.formulario.setValue({ fechaInicio: hoy, fechaFin: siguiente });
      dialogo.guardar();
      http
        .expectOne(API_URL + '/reservas')
        .flush(null, { status: 401, statusText: 'Unauthorized' });
      await harness.fixture.whenStable();
      expect(TestBed.inject(Router).url).toBe('/login?vehiculo=7&marca=Toyota');
      expect(localStorage.getItem('noir.jwt.session')).toBeNull();
      http.verify();
    } finally {
      auth.logout();
    }
  });

  it('impide registrar una reserva sin JWT', () => {
    const http = configurar();
    TestBed.inject(AuthService).logout();
    const fixture = TestBed.createComponent(ModalReserva);
    fixture.componentRef.setInput('modelo', modelo);
    fixture.detectChanges();
    const sesionRequerida = vi.fn();
    fixture.componentInstance.sesionRequerida.subscribe(sesionRequerida);
    fixture.componentInstance.guardar();

    expect(sesionRequerida).toHaveBeenCalledOnce();
    http.expectNone({ method: 'POST', url: API_URL + '/reservas' });
    http.verify();
  });
});
