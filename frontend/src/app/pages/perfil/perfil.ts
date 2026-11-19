import { afterRenderEffect, Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize, timeout } from 'rxjs';
import { UsuarioDTO } from '../../models';
import { AuthService } from '../../services/auth';
import { mensajeError } from '../../services/error';
@Component({
  selector: 'app-perfil',
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './perfil.html',
  styleUrl: './perfil.css',
})
export class Perfil {
  auth = inject(AuthService);

  private router = inject(Router);

  perfil = signal<UsuarioDTO | null>(null);

  cargando = signal(false);

  error = signal('');

  exito = signal('');

  editando = signal(false);

  guardando = signal(false);

  private editor = viewChild<ElementRef<HTMLDialogElement>>('editor');

  readonly formulario = inject(FormBuilder).nonNullable.group({
    nombres: ['', [Validators.required, Validators.pattern(/\S/)]],
    apellidos: ['', [Validators.required, Validators.pattern(/\S/)]],
    telefono: ['', [Validators.required, Validators.pattern(/^\d{9}$/)]],
  });

  constructor() {
    afterRenderEffect(() => {
      const dialogo = this.editor()?.nativeElement;
      const abierto = this.editando();
      if (!dialogo) {
        return;
      }
      if (abierto && !dialogo.open) dialogo.showModal?.();
      if (!abierto && dialogo.open) dialogo.close();
    });
    this.cargarPerfil();
  }

  cerrarSesion(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }

  editar(): void {
    const usuario = this.perfil();
    if (!usuario || this.guardando()) {
      return;
    }
    this.formulario.reset({
      nombres: usuario.nombres,
      apellidos: usuario.apellidos,
      telefono: usuario.telefono,
    });
    this.error.set('');
    this.exito.set('');
    this.editando.set(true);
  }

  cancelar(): void {
    if (this.guardando()) {
      return;
    }
    this.editando.set(false);
    this.error.set('');
  }

  guardar(): void {
    if (this.guardando()) {
      return;
    }
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      this.error.set('Completa nombres, apellidos y un teléfono de 9 dígitos.');
      return;
    }
    const { nombres, apellidos, telefono } = this.formulario.getRawValue();
    const datos = {
      nombres: nombres.trim(),
      apellidos: apellidos.trim(),
      telefono,
    };
    this.guardando.set(true);
    this.error.set('');
    this.exito.set('');
    this.auth
      .actualizarMe(datos)
      .pipe(
        timeout(10000),
        finalize(() => this.guardando.set(false)),
      )
      .subscribe({
        next: (usuario) => {
          this.perfil.set(usuario);
          this.editando.set(false);
          this.exito.set('Perfil actualizado correctamente.');
        },
        error: (error) => {
          this.error.set(mensajeError(error));
          if (error.status === 401) {
            this.perfil.set(null);
            this.editando.set(false);
          }
        },
      });
  }

  cancelarDesdeModal(event: Event): void {
    event.preventDefault();
    this.cancelar();
  }

  cargarPerfil(): void {
    if (this.guardando()) {
      return;
    }
    this.editando.set(false);
    this.exito.set('');
    this.cargando.set(true);
    this.error.set('');
    this.auth
      .consultarMe()
      .pipe(
        timeout(10000),
        finalize(() => this.cargando.set(false)),
      )
      .subscribe({
        next: (perfil) => this.perfil.set(perfil),
        error: (error) => {
          this.error.set(mensajeError(error));
          if (error.status === 401) {
            this.perfil.set(null);
          }
        },
      });
  }
}
