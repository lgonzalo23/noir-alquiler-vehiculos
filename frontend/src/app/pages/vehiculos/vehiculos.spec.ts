import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { tokenInterceptor } from '../../interceptors/token-interceptor';
import { Vehiculos } from './vehiculos';
describe('Catálogo público', () => {
  it('filtra al escribir y al cambiar de categoría, sin nuevas peticiones', async () => {
    TestBed.configureTestingModule({
      imports: [Vehiculos],
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([tokenInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    const fixture = TestBed.createComponent(Vehiculos),
      component = fixture.componentInstance,
      http = TestBed.inject(HttpTestingController);
    http.expectOne('https://noir-backend-h8zo.onrender.com/api/categorias').flush([
      { id: 2, nombre: 'SUV' },
      { id: 3, nombre: 'Sedán' },
    ]);
    http.expectOne('https://noir-backend-h8zo.onrender.com/api/modelos').flush([
      {
        id: 1,
        marca: 'Toyota',
        modelo: 'RAV4',
        anio: 2025,
        capacidad: 5,
        transmision: 'Automática',
        precioDia: 180,
        cantidadUnidades: 3,
        imagenUrl: 'https://example.com/toyota.jpg',
        categoriaId: 2,
        categoriaNombre: 'SUV',
      },
      { id: 2, marca: 'Toyota', modelo: 'Corolla', categoriaNombre: 'Sedán', cantidadUnidades: 1 },
      { id: 3, marca: 'Kia', modelo: 'Sportage', categoriaNombre: 'SUV', cantidadUnidades: 1 },
    ]);
    fixture.detectChanges();
    await fixture.whenStable();
    const buscador: HTMLInputElement = fixture.nativeElement.querySelector('#marcaPublica');
    const categorias: HTMLSelectElement = fixture.nativeElement.querySelector('#categoriaPublica');
    buscador.value = 'Toyota';
    buscador.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(component.vehiculosVisibles().length).toBe(2);
    categorias.value = 'SUV';
    categorias.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(component.vehiculosVisibles().length).toBe(1);
    expect(fixture.nativeElement.textContent).toContain('RAV4');
    expect(fixture.nativeElement.textContent).toContain('3 unidades');
    expect(fixture.nativeElement.querySelectorAll('article')).toHaveLength(1);
    expect(fixture.nativeElement.textContent).not.toContain('Eliminar');
    const imagen: HTMLImageElement = fixture.nativeElement.querySelector('article img');
    expect(imagen.getAttribute('src')).toBe('https://example.com/toyota.jpg');
    imagen.dispatchEvent(new Event('error'));
    expect(imagen.getAttribute('src')).toBe('/imagenes/auto-suv.jpg');
    imagen.dispatchEvent(new Event('error'));
    expect(imagen.getAttribute('src')).toBe('/imagenes/auto-suv.jpg');
    expect(component.imagen({ ...component.vehiculos()[0], imagenUrl: '' })).toBe(
      '/imagenes/auto-suv.jpg',
    );
    buscador.value = '';
    buscador.dispatchEvent(new Event('input'));
    categorias.value = '';
    categorias.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('article')).toHaveLength(3);
    http.verify();
  });
});
