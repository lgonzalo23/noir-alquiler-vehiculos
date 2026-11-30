import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { tokenInterceptor } from '../../interceptors/token-interceptor';
import { AdminUsuarios } from './admin-usuarios';
describe('Panel administrador', () => {
  let fixture: ComponentFixture<AdminUsuarios>;
  let component: AdminUsuarios;
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AdminUsuarios],
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([tokenInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    fixture = TestBed.createComponent(AdminUsuarios);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    http.expectOne('https://noir-backend-h8zo.onrender.com/api/usuarios').flush([]);
    http
      .expectOne('https://noir-backend-h8zo.onrender.com/api/categorias')
      .flush([{ id: 2, nombre: 'SUV', descripcion: 'Familiar' }]);
  });
  afterEach(() => http.verify());
  it('filtra al escribir y al cambiar el rol, sin nuevas peticiones', async () => {
    component.cargar();
    http.expectOne('https://noir-backend-h8zo.onrender.com/api/usuarios').flush([
      { id: 1, nombres: 'Ana', correo: 'ana@noir.com', rol: 'USER', estado: true },
      { id: 2, nombres: 'Andrés', correo: 'andres@noir.com', rol: 'ADMIN', estado: true },
      { id: 3, nombres: 'Luisa', correo: 'luisa@noir.com', rol: 'USER', estado: true },
    ]);
    fixture.detectChanges();
    await fixture.whenStable();
    const buscador: HTMLInputElement = fixture.nativeElement.querySelector('#buscarRegistro');
    const roles: HTMLSelectElement = fixture.nativeElement.querySelector('#buscarRol');
    const filas = () => fixture.nativeElement.querySelectorAll('tbody tr').length;
    buscador.value = 'an';
    buscador.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(filas()).toBe(2);
    roles.value = 'ADMIN';
    roles.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(filas()).toBe(1);
    expect(fixture.nativeElement.querySelector('tbody').textContent).toContain('andres@noir.com');
    buscador.value = '';
    buscador.dispatchEvent(new Event('input'));
    roles.value = '';
    roles.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(filas()).toBe(3);
  });
  it('muestra los campos obligatorios de categoría y modelo al guardar', () => {
    component.cambiarArea('categorias');
    http.expectOne('https://noir-backend-h8zo.onrender.com/api/categorias').flush([]);
    component.nuevo();
    component.guardar();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('#categoriaNombreError')?.textContent).toContain(
      'Ingresa el nombre',
    );

    component.cambiarArea('modelos');
    http.expectOne('https://noir-backend-h8zo.onrender.com/api/modelos').flush([]);
    http.expectOne('https://noir-backend-h8zo.onrender.com/api/categorias').flush([]);
    component.nuevo();
    component.modeloForm.patchValue({ anio: 1899, capacidad: 0, precioDia: 0, transmision: '' });
    component.guardar();
    fixture.detectChanges();
    for (const campo of [
      'marca',
      'modelo',
      'anio',
      'capacidad',
      'precioDia',
      'Categoria',
      'transmision',
    ]) {
      expect(fixture.nativeElement.querySelector('#vehiculo' + campo + 'Error')).not.toBeNull();
    }
  });

  it('envía únicamente la placa, el estado físico y el ID del modelo de la unidad', () => {
    component.cambiarArea('vehiculos');
    http.expectOne('https://noir-backend-h8zo.onrender.com/api/vehiculos').flush([]);
    http
      .expectOne('https://noir-backend-h8zo.onrender.com/api/modelos')
      .flush([{ id: 2, marca: 'Toyota', modelo: 'RAV4' }]);
    component.nuevo();
    component.guardar();
    fixture.detectChanges();
    const estado: HTMLInputElement = fixture.nativeElement.querySelector('#unidadEstado');
    expect(estado.readOnly).toBe(true);
    expect(estado.value).toBe('Disponible');
    expect(fixture.nativeElement.querySelector('#unidadPlacaError')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('#unidadModeloError')).not.toBeNull();

    component.vehiculoForm.setValue({
      placa: 'ABC-123',
      modeloVehiculoId: 2,
      estado: 'DISPONIBLE',
    });
    component.guardar();
    const req = http.expectOne('https://noir-backend-h8zo.onrender.com/api/vehiculos');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      placa: 'ABC-123',
      modeloVehiculoId: 2,
      estado: 'DISPONIBLE',
    });
    req.flush({ ...req.request.body, id: 1 });
    http.expectOne('https://noir-backend-h8zo.onrender.com/api/vehiculos').flush([]);
  });
  it('muestra las reservas vencidas en el filtro sin acciones de confirmación ni cancelación', () => {
    component.cambiarArea('reservas');
    http.expectOne('https://noir-backend-h8zo.onrender.com/api/reservas').flush([
      { id: 8, estado: 'VENCIDA', vehiculoPlaca: 'CMP-101' },
      { id: 9, estado: 'PENDIENTE', vehiculoPlaca: 'CMP-102' },
    ]);
    http.expectOne('https://noir-backend-h8zo.onrender.com/api/alquileres').flush([]);
    component.estadoMovimiento.set('VENCIDA');
    fixture.detectChanges();
    const fila: HTMLTableRowElement = fixture.nativeElement.querySelector('tbody tr');
    expect(fila.textContent).toContain('VENCIDA');
    expect(fila.textContent).toContain('CMP-101');
    expect(fila.querySelector('button')).toBeNull();
  });

  it('confirma la entrega dentro del intervalo y solo envía la reserva', () => {
    vi.spyOn(component, 'hoy', 'get').mockReturnValue('2026-11-17');
    const reserva = {
      id: 5,
      vehiculoPlaca: 'AUD-005',
      estado: 'CONFIRMADA',
      fechaInicio: '2026-11-17',
      fechaFin: '2026-11-19',
    };
    component.cambiarArea('reservas');
    http.expectOne('https://noir-backend-h8zo.onrender.com/api/reservas').flush([
      reserva,
      { ...reserva, id: 6, vehiculoPlaca: 'AUD-006', fechaInicio: '2026-11-18' },
      {
        ...reserva,
        id: 7,
        vehiculoPlaca: 'AUD-007',
        fechaInicio: '2026-11-15',
        fechaFin: '2026-11-17',
      },
    ]);
    http.expectOne('https://noir-backend-h8zo.onrender.com/api/alquileres').flush([]);
    fixture.detectChanges();
    const botones = Array.from(
      fixture.nativeElement.querySelectorAll('tbody button') as NodeListOf<HTMLButtonElement>,
    ).filter((boton) => boton.textContent.includes('Registrar entrega'));
    const botonEntrega = (placa: string) =>
      botones.find((boton) => boton.closest('tr')?.textContent?.includes(placa));
    expect(botonEntrega('AUD-005')?.disabled).toBe(false);
    expect(botonEntrega('AUD-006')?.disabled).toBe(true);
    expect(botonEntrega('AUD-007')?.disabled).toBe(true);

    botonEntrega('AUD-005')!.click();
    fixture.detectChanges();
    const modal: HTMLDialogElement = fixture.nativeElement.querySelector('.dialogo-alquiler');
    expect(modal.querySelector('h2')?.textContent?.trim()).toBe('Registrar entrega');
    expect(modal.textContent?.replace(/\s+/g, ' ')).toContain(
      'La entrega se registrará con la fecha actual de Lima.',
    );
    expect(modal.querySelector('input')).toBeNull();
    expect(modal.querySelector('time')?.textContent?.trim()).toBe('17/11/2026');
    expect(modal.querySelector('button[type="submit"]')?.textContent).toContain(
      'Confirmar entrega',
    );
    http.expectNone('https://noir-backend-h8zo.onrender.com/api/alquileres');

    const confirmar = () =>
      modal.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    confirmar();
    confirmar();
    const entrega = {
      method: 'POST',
      url: 'https://noir-backend-h8zo.onrender.com/api/alquileres',
    };
    const peticion = http.expectOne(entrega);
    expect(peticion.request.body).toEqual({ reserva: { id: 5 } });
    fixture.detectChanges();
    expect(modal.querySelector('fieldset')?.disabled).toBe(true);
    expect(modal.querySelector('.spinner-border')).not.toBeNull();

    peticion.flush(
      { detail: 'La unidad no está disponible para la entrega.' },
      { status: 409, statusText: 'Conflict' },
    );
    fixture.detectChanges();
    expect(modal.querySelector('[role="alert"]')?.textContent).toContain(
      'La unidad no está disponible',
    );
    expect(modal.querySelector('fieldset')?.disabled).toBe(false);

    confirmar();
    const alquiler = { id: 1, reservaId: 5, fechaEntrega: '2026-11-17', estado: 'ACTIVO' };
    http.expectOne(entrega).flush(alquiler);
    http.expectOne('https://noir-backend-h8zo.onrender.com/api/reservas').flush([reserva]);
    http.expectOne('https://noir-backend-h8zo.onrender.com/api/alquileres').flush([alquiler]);
    expect(component.operacionAlquiler()).toBeNull();
    expect(component.tieneAlquiler(5)).toBe(true);
  });

  it('registra la devolución de un alquiler activo y recarga la lista', () => {
    vi.spyOn(component, 'hoy', 'get').mockReturnValue('2026-01-12');
    const alquiler = {
      id: 9,
      reservaId: 4,
      usuarioNombre: 'Cliente',
      vehiculoMarca: 'Kia',
      vehiculoModelo: 'K3',
      fechaEntrega: '2026-01-10',
      fechaDevolucion: null,
      estado: 'ACTIVO' as const,
    };
    component.cambiarArea('alquileres');
    http
      .expectOne('https://noir-backend-h8zo.onrender.com/api/reservas')
      .flush([{ id: 4, vehiculoPlaca: 'SDN-203', fechaFin: '2026-01-11' }]);
    http.expectOne('https://noir-backend-h8zo.onrender.com/api/alquileres').flush([alquiler]);
    expect(component.placaAlquiler(4)).toBe('SDN-203');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('tbody').textContent).toContain('Atrasado');
    component.registrarDevolucion(alquiler);
    fixture.detectChanges();
    const modal: HTMLDialogElement = fixture.nativeElement.querySelector('.dialogo-alquiler');
    expect(modal.querySelector('input')).toBeNull();
    expect(modal.querySelector('time')?.textContent?.trim()).toBe('12/01/2026');
    expect(modal.querySelector('button[type="submit"]')?.textContent).toContain(
      'Confirmar devolución',
    );
    http.expectNone('https://noir-backend-h8zo.onrender.com/api/alquileres/9/finalizar');

    component.guardarAlquiler();
    component.guardarAlquiler();
    const req = http.expectOne({
      method: 'PUT',
      url: 'https://noir-backend-h8zo.onrender.com/api/alquileres/9/finalizar',
    });
    expect(req.request.body).toBeNull();
    const devuelto = { ...alquiler, estado: 'FINALIZADO', fechaDevolucion: '2026-01-12' };
    req.flush(devuelto);
    http
      .expectOne('https://noir-backend-h8zo.onrender.com/api/reservas')
      .flush([{ id: 4, vehiculoPlaca: 'SDN-203', fechaFin: '2026-01-11' }]);
    http.expectOne('https://noir-backend-h8zo.onrender.com/api/alquileres').flush([devuelto]);
    expect(component.alquileres()[0].estado).toBe('FINALIZADO');
    expect(component.alquileres()[0].fechaDevolucion).toBe('2026-01-12');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('tbody').textContent).toContain('Finalizado');
    expect(fixture.nativeElement.querySelector('tbody button')).toBeNull();
    expect(component.operacionAlquiler()).toBeNull();
  });
  it('presenta acceso denegado ante 403', () => {
    component.cargar();
    http
      .expectOne('https://noir-backend-h8zo.onrender.com/api/usuarios')
      .flush(null, { status: 403, statusText: 'Forbidden' });
    expect(component.error()).toContain('No tienes permisos');
    expect(component.cargando()).toBe(false);
  });
});
