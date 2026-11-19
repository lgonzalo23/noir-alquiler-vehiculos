import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize, timeout } from 'rxjs';
import { AuthService } from '../../services/auth';
import { mensajeError } from '../../services/error';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-registro',
  templateUrl: './registro.html',
})
export class Registro {
  private auth = inject(AuthService);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);
  readonly mensajePoliticaContrasena =
    'La contraseña debe tener al menos 8 caracteres e incluir una mayúscula, una minúscula, un número y un carácter especial.';
  readonly mensajeDniInvalido = 'El DNI debe contener exactamente 8 dígitos.';
  readonly mensajeTelefonoInvalido = 'El teléfono debe contener exactamente 9 dígitos.';
  readonly formulario = inject(FormBuilder).nonNullable.group(
    {
      nombres: ['', [Validators.required, Validators.pattern(/\S/)]],
      apellidos: ['', [Validators.required, Validators.pattern(/\S/)]],
      dni: ['', [Validators.required, Validators.pattern(/^\d{8}$/)]],
      telefono: ['', [Validators.required, Validators.pattern(/^\d{9}$/)]],
      correo: ['', [Validators.required, Validators.email]],
      password: [
        '',
        [
          Validators.required,
          Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/),
        ],
      ],
      confirmarPassword: ['', Validators.required],
    },
    {
      validators: (form) =>
        form.get('password')?.value === form.get('confirmarPassword')?.value
          ? null
          : { noCoinciden: true },
    },
  );

  cargando = signal(false);
  mensajeError = signal('');
  mensajeExito = signal('');

  registrar(): void {
    if (this.cargando() || this.mensajeExito()) {
      return;
    }
    this.mensajeError.set('');
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const { nombres, apellidos, dni, telefono, correo, password } = this.formulario.getRawValue();
    this.cargando.set(true);
    this.auth
      .registrar({
        nombres: nombres.trim(),
        apellidos: apellidos.trim(),
        dni,
        telefono,
        correo: correo.trim(),
        password,
      })
      .pipe(
        timeout(10000),
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.cargando.set(false)),
      )
      .subscribe({
        next: () => {
          this.formulario.reset();
          this.mensajeExito.set('Cuenta creada correctamente. Te llevaremos al inicio de sesión.');
          const timer = setTimeout(() => this.router.navigate(['/login']), 1200);
          this.destroyRef.onDestroy(() => clearTimeout(timer));
        },
        error: (error: unknown) => this.mensajeError.set(mensajeError(error)),
      });
  }
}
