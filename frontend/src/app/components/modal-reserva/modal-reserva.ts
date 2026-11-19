import { DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
  AfterViewInit,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { ModeloVehiculo, Reserva } from '../../models';
import { mensajeError } from '../../services/error';
import { AuthService } from '../../services/auth';
import { ReservaService } from '../../services/reserva';

@Component({
  selector: 'app-modal-reserva',
  imports: [DecimalPipe, ReactiveFormsModule, RouterLink],
  templateUrl: './modal-reserva.html',
  styleUrl: './modal-reserva.css',
})
export class ModalReserva implements AfterViewInit {
  readonly modelo = input.required<ModeloVehiculo>();
  readonly cerrado = output<void>();
  readonly sesionRequerida = output<void>();
  private dialogo = viewChild.required<ElementRef<HTMLDialogElement>>('dialogo');

  private reservas = inject(ReservaService);
  private auth = inject(AuthService);
  private destroyRef = inject(DestroyRef);

  readonly reserva = signal<Reserva | null>(null);

  readonly error = signal('');
  readonly guardando = signal(false);

  readonly formulario = inject(FormBuilder).nonNullable.group(
    {
      fechaInicio: ['', Validators.required],
      fechaFin: ['', Validators.required],
    },
    {
      validators: (form) => {
        const inicio = form.get('fechaInicio')?.value;
        const fin = form.get('fechaFin')?.value;
        const hoy = this.fechaMinima;
        const errores: ValidationErrors = {};
        if (inicio && inicio < hoy) {
          errores['inicioPasado'] = true;
        }
        if (fin && fin < hoy) {
          errores['finPasado'] = true;
        }
        if (inicio && fin && fin <= inicio) {
          errores['ordenFechas'] = true;
        }
        return Object.keys(errores).length ? errores : null;
      },
    },
  );

  readonly imagenRespaldo = '/imagenes/auto-compacto.jpg';

  ngAfterViewInit(): void {
    this.dialogo().nativeElement.showModal?.();
  }

  cerrar(event?: Event): void {
    event?.preventDefault();
    if (this.guardando()) return;
    this.dialogo().nativeElement.close?.();
    this.cerrado.emit();
  }

  get fechaMinima(): string {
    return new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Lima' }).format(new Date());
  }

  get estimacion(): { dias: number; total: number } | null {
    if (this.formulario.invalid) {
      return null;
    }

    const { fechaInicio, fechaFin } = this.formulario.getRawValue();
    const inicio = Date.parse(fechaInicio + 'T00:00:00Z');
    const fin = Date.parse(fechaFin + 'T00:00:00Z');
    const dias = (fin - inicio) / 86_400_000;
    return Number.isInteger(dias) && dias > 0
      ? { dias, total: dias * this.modelo().precioDia }
      : null;
  }

  imagenFallida(event: Event): void {
    const imagen = event.target as HTMLImageElement;
    if (imagen.getAttribute('src') !== this.imagenRespaldo) imagen.src = this.imagenRespaldo;
  }

  guardar(): void {
    const modelo = this.modelo();
    if (this.guardando() || this.reserva() || !modelo.id || !modelo.cantidadUnidades) {
      return;
    }
    if (!this.auth.estaAutenticado()) {
      this.sesionRequerida.emit();
      return;
    }
    this.error.set('');
    this.formulario.updateValueAndValidity();
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.guardando.set(true);
    this.reservas
      .crear(modelo.id, this.formulario.getRawValue())
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.guardando.set(false)),
      )
      .subscribe({
        next: (reserva) => this.reserva.set(reserva),
        error: (error: unknown) => {
          if (
            error instanceof HttpErrorResponse &&
            error.status === 401 &&
            !this.auth.estaAutenticado()
          ) {
            this.sesionRequerida.emit();
            return;
          }
          this.error.set(mensajeError(error, 'La reserva no pudo registrarse.'));
        },
      });
  }
}
