import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize, timeout } from 'rxjs';
import { ModalReserva } from '../../components/modal-reserva/modal-reserva';
import { Categoria, ModeloVehiculo } from '../../models';
import { AuthService } from '../../services/auth';
import { CategoriaService } from '../../services/categoria';
import { mensajeError } from '../../services/error';
import { ModeloVehiculoService } from '../../services/modelo-vehiculo';
@Component({
  selector: 'app-vehiculos',
  imports: [FormsModule, DecimalPipe, ModalReserva],
  templateUrl: './vehiculos.html',
})
export class Vehiculos {
  private router = inject(Router);
  private ruta = inject(ActivatedRoute);
  private auth = inject(AuthService);
  private servicio = inject(ModeloVehiculoService);
  private categoriasService = inject(CategoriaService);
  vehiculos = signal<ModeloVehiculo[]>([]);
  categorias = signal<Categoria[]>([]);
  cargando = signal(false);
  error = signal('');
  errorCategorias = signal('');
  readonly modeloSeleccionado = signal<ModeloVehiculo | null>(null);
  readonly marca = signal('');
  readonly categoria = signal('');
  readonly vehiculosVisibles = computed(() => {
    const marca = this.marca().trim().toLowerCase();
    const categoria = this.categoria().toLowerCase();
    return this.vehiculos().filter((vehiculo) => {
      const nombre = (vehiculo.marca + ' ' + vehiculo.modelo).toLowerCase();
      return (
        nombre.includes(marca) &&
        (!categoria || vehiculo.categoriaNombre.toLowerCase() === categoria)
      );
    });
  });

  constructor() {
    const parametros = this.ruta.snapshot.queryParamMap;
    this.marca.set(parametros.get('marca') ?? '');
    this.categoria.set(parametros.get('categoria') ?? '');
    this.cargarCategorias();
    this.cargarVehiculos();
  }
  cargarCategorias(): void {
    this.errorCategorias.set('');
    this.categoriasService
      .listar()
      .pipe(timeout(10000))
      .subscribe({
        next: (datos) => this.categorias.set(datos),
        error: (error) => this.errorCategorias.set(mensajeError(error)),
      });
  }
  cargarVehiculos(): void {
    if (this.cargando()) {
      return;
    }
    this.cargando.set(true);
    this.error.set('');
    this.servicio
      .listar()
      .pipe(
        timeout(10000),
        finalize(() => this.cargando.set(false)),
      )
      .subscribe({
        next: (datos) => {
          this.vehiculos.set(datos);
          const intento = this.ruta.snapshot.queryParamMap.get('vehiculo');
          if (intento === null || !this.auth.estaAutenticado()) return;

          const modelo = datos.find((auto) => String(auto.id) === intento);
          if (modelo?.cantidadUnidades) this.modeloSeleccionado.set(modelo);
          this.router.navigate([], {
            relativeTo: this.ruta,
            queryParams: { vehiculo: null },
            queryParamsHandling: 'merge',
            replaceUrl: true,
          });
        },
        error: (error) => {
          this.vehiculos.set([]);
          this.error.set(mensajeError(error));
        },
      });
  }
  alquilar(vehiculo: ModeloVehiculo): void {
    if (!vehiculo.id || !vehiculo.cantidadUnidades) return;

    if (!this.auth.estaAutenticado()) {
      this.continuarTrasLogin(vehiculo);
      return;
    }

    this.modeloSeleccionado.set(vehiculo);
  }

  continuarTrasLogin(vehiculo: ModeloVehiculo): void {
    void this.router.navigate(['/login'], {
      queryParams: {
        vehiculo: vehiculo.id,
        marca: this.marca() || null,
        categoria: this.categoria() || null,
      },
    });
  }

  imagen(vehiculo: ModeloVehiculo): string {
    return vehiculo.imagenUrl?.trim() || this.imagenRespaldo(vehiculo);
  }
  imagenFallida(event: Event, vehiculo: ModeloVehiculo): void {
    const imagen = event.target as HTMLImageElement;
    const respaldo = this.imagenRespaldo(vehiculo);
    if (imagen.getAttribute('src') !== respaldo) imagen.src = respaldo;
  }
  imagenRespaldo(vehiculo: ModeloVehiculo): string {
    const nombre = vehiculo.categoriaNombre?.toLowerCase() || '';
    const tipo = nombre.includes('suv')
      ? 'suv'
      : nombre.includes('sed')
        ? 'sedan'
        : nombre.includes('pickup')
          ? 'pickup'
          : nombre.includes('lujo')
            ? 'lujo'
            : 'compacto';
    return '/imagenes/auto-' + tipo + '.jpg';
  }
}
