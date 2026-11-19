import { DatePipe, DecimalPipe, TitleCasePipe } from '@angular/common';
import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { finalize, timeout } from 'rxjs';
import { Reserva } from '../../models';
import { mensajeError } from '../../services/error';
import { ModeloVehiculoService } from '../../services/modelo-vehiculo';
import { ReservaService } from '../../services/reserva';

@Component({
  imports: [DatePipe, DecimalPipe, TitleCasePipe, RouterLink],
  templateUrl: './mis-reservas.html',
  styleUrl: './mis-reservas.css',
})
export class MisReservas {
  readonly reservas = signal<Reserva[]>([]);

  readonly estados = ['PENDIENTE', 'CONFIRMADA', 'CANCELADA', 'VENCIDA'] as const;

  readonly estadoSeleccionado = signal<Reserva['estado'] | ''>('');

  readonly reservasVisibles = computed(() => {
    const estado = this.estadoSeleccionado();
    return estado
      ? this.reservas().filter((reserva) => reserva.estado === estado)
      : this.reservas();
  });

  readonly fotos = signal(new Map<number, string>());

  readonly cargando = signal(true);

  readonly error = signal('');

  private modelos = inject(ModeloVehiculoService);

  private servicio = inject(ReservaService);

  private destroyRef = inject(DestroyRef);

  constructor() {
    this.cargar();
  }

  filtrar(valor: string): void {
    this.estadoSeleccionado.set(this.estados.find((estado) => estado === valor) ?? '');
  }

  cargar(): void {
    this.cargando.set(true);
    this.error.set('');
    this.servicio
      .listarPropias()
      .pipe(
        timeout(10000),
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.cargando.set(false)),
      )
      .subscribe({
        next: (reservas) => {
          this.reservas.set([...reservas].sort((a, b) => b.id - a.id));
          if (reservas.length) this.cargarFotos();
        },
        error: (error: unknown) => this.error.set(mensajeError(error)),
      });
  }

  ocultarFoto(event: Event): void {
    (event.target as HTMLImageElement).hidden = true;
  }

  private cargarFotos(): void {
    this.modelos
      .listar()
      .pipe(timeout(10000), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (modelos) => {
          const fotos = new Map<number, string>();
          for (const { id, imagenUrl } of modelos) {
            if (id !== undefined && imagenUrl?.trim()) fotos.set(id, imagenUrl.trim());
          }
          this.fotos.set(fotos);
        },
        error: () => this.fotos.set(new Map()),
      });
  }
}
