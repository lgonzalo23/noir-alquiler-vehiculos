import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Observable } from 'rxjs';
import { tokenInterceptor } from '../interceptors/token-interceptor';
import { AuthService } from './auth';
import { CategoriaService } from './categoria';
import { ModeloVehiculoService } from './modelo-vehiculo';
import { UsuarioService } from './usuario';
import { VehiculoService } from './vehiculo';
import { TOKEN_ADMIN } from '../testing/jwt-prueba';
describe('Contrato HTTP del catálogo y administración', () => {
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
    http = TestBed.inject(HttpTestingController);
    TestBed.inject(AuthService).login('admin@noir.com', 'clave').subscribe();
    http
      .expectOne('https://noir-backend-h8zo.onrender.com/api/auth/login')
      .flush({ token: TOKEN_ADMIN, correo: 'admin@noir.com', rol: 'ADMIN' });
    http
      .expectOne('https://noir-backend-h8zo.onrender.com/api/auth/me')
      .flush({ id: 1, rol: 'ADMIN', estado: true, correo: 'admin@noir.com' });
  });
  afterEach(() => {
    http.verify();
    localStorage.clear();
  });
  it('mantiene consultas públicas sin credenciales y usa los parámetros del backend', () => {
    TestBed.inject(ModeloVehiculoService).listar('Toyota & Kia', 'SUV').subscribe();
    let req = http.expectOne((r) => r.url.endsWith('/modelos'));
    expect(req.request.params.get('marca')).toBe('Toyota & Kia');
    expect(req.request.params.get('categoria')).toBe('SUV');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush([]);
    TestBed.inject(VehiculoService).buscarCategoria('SUV').subscribe();
    req = http.expectOne((r) => r.url.endsWith('/vehiculos/categoria'));
    expect(req.request.params.get('nombre')).toBe('SUV');
    req.flush([]);
    TestBed.inject(CategoriaService).buscarNombre('SUV').subscribe();
    req = http.expectOne((r) => r.url.endsWith('/categorias/nombre'));
    expect(req.request.params.get('valor')).toBe('SUV');
    req.flush([]);
    TestBed.inject(UsuarioService).buscarCorreo('ana').subscribe();
    req = http.expectOne((r) => r.url.endsWith('/usuarios/correo'));
    expect(req.request.params.get('valor')).toBe('ana');
    req.flush([]);
    TestBed.inject(UsuarioService).buscarRol('USER').subscribe();
    req = http.expectOne((r) => r.url.endsWith('/usuarios/rol'));
    expect(req.request.params.get('valor')).toBe('USER');
    req.flush([]);
  });
  it('crea, actualiza y elimina usuarios, categorías, modelos y unidades con JWT', () => {
    const usuario = {
      nombres: 'Ana',
      apellidos: 'NOIR',
      dni: '12345678',
      telefono: '987654321',
      correo: 'ana@noir.com',
      password: 'clave',
      rol: 'USER' as const,
      estado: true,
    };
    const categoria = { nombre: 'SUV', descripcion: 'Familiar' };
    const modelo = {
      marca: 'Toyota',
      modelo: 'RAV4',
      anio: 2025,
      capacidad: 5,
      transmision: 'Automática',
      precioDia: 180,
      imagenUrl: '/imagenes/auto-suv.jpg',
      categoriaId: 2,
    };
    const vehiculo = { placa: 'ABC-123', estado: 'DISPONIBLE' as const, modeloVehiculoId: 2 };
    const casos = [
      {
        ruta: 'usuarios',
        crear: () => TestBed.inject(UsuarioService).crear(usuario),
        actualizar: () =>
          TestBed.inject(UsuarioService).actualizar(2, { ...usuario, password: '' }),
        eliminar: () => TestBed.inject(UsuarioService).eliminar(2),
      },
      {
        ruta: 'categorias',
        crear: () => TestBed.inject(CategoriaService).crear(categoria),
        actualizar: () => TestBed.inject(CategoriaService).actualizar(2, categoria),
        eliminar: () => TestBed.inject(CategoriaService).eliminar(2),
      },
      {
        ruta: 'modelos',
        crear: () => TestBed.inject(ModeloVehiculoService).crear(modelo),
        actualizar: () => TestBed.inject(ModeloVehiculoService).actualizar(2, modelo),
        eliminar: () => TestBed.inject(ModeloVehiculoService).eliminar(2),
      },
      {
        ruta: 'vehiculos',
        crear: () => TestBed.inject(VehiculoService).crear(vehiculo),
        actualizar: () => TestBed.inject(VehiculoService).actualizar(2, vehiculo),
        eliminar: () => TestBed.inject(VehiculoService).eliminar(2),
      },
    ];
    for (const caso of casos) {
      for (const [metodo, accion, sufijo] of [
        ['POST', caso.crear, ''],
        ['PUT', caso.actualizar, '/2'],
        ['DELETE', caso.eliminar, '/2'],
      ] as const) {
        (accion() as Observable<unknown>).subscribe();
        const req = http.expectOne('https://noir-backend-h8zo.onrender.com/api/' + caso.ruta + sufijo);
        expect(req.request.method).toBe(metodo);
        expect(req.request.headers.get('Authorization')).toBe('Bearer ' + TOKEN_ADMIN);
        if (caso.ruta === 'vehiculos' && metodo !== 'DELETE')
          expect(req.request.body).toEqual(vehiculo);
        req.flush(metodo === 'DELETE' ? null : { id: 2 });
      }
    }
  });
});
