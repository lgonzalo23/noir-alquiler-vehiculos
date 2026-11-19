import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize, timeout } from 'rxjs';
import { AuthService } from '../../services/auth';
import { mensajeError } from '../../services/error';
@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-login',
  templateUrl: './login.html',
})
export class Login {
  private auth = inject(AuthService);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);
  private route = inject(ActivatedRoute);
  readonly formulario = inject(FormBuilder).nonNullable.group({
    correo: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });
  cargando = signal(false);
  mensajeError = signal('');
  iniciarSesion(): void {
    if (this.cargando()) {
      return;
    }
    this.mensajeError.set('');
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }
    const { correo, password } = this.formulario.getRawValue();
    this.cargando.set(true);
    this.auth
      .login(correo.trim(), password)
      .pipe(
        timeout(10000),
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.cargando.set(false)),
      )
      .subscribe({
        next: (usuario) => {
          this.formulario.controls.password.reset();
          if (usuario.rol === 'ADMIN') {
            this.router.navigate(['/admin']);
            return;
          }

          const parametros = this.route.snapshot.queryParamMap;
          const vehiculo = parametros.get('vehiculo');
          if (vehiculo && /^[1-9]\d*$/.test(vehiculo)) {
            this.router.navigate(['/vehiculos'], {
              queryParams: {
                vehiculo,
                marca: parametros.get('marca'),
                categoria: parametros.get('categoria'),
              },
            });
            return;
          }

          this.router.navigate(['/']);
        },
        error: (error) =>
          this.mensajeError.set(
            error instanceof HttpErrorResponse && error.status === 401
              ? 'Correo o contraseña incorrectos'
              : mensajeError(error),
          ),
      });
  }
}
