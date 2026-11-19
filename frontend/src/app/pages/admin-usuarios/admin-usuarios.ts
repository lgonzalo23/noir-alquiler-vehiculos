import { DatePipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
  afterRenderEffect,
  Component,
  computed,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize, forkJoin, Observable, timeout } from 'rxjs';
import {
  Alquiler,
  Categoria,
  ModeloVehiculo,
  Reserva,
  UsuarioDTO,
  UsuarioRequest,
  Vehiculo,
} from '../../models';
import { AlquilerService } from '../../services/alquiler';
import { AuthService } from '../../services/auth';
import { CategoriaService } from '../../services/categoria';
import { mensajeError } from '../../services/error';
import { ModeloVehiculoService } from '../../services/modelo-vehiculo';
import { ReservaService } from '../../services/reserva';
import { UsuarioService } from '../../services/usuario';
import { VehiculoService } from '../../services/vehiculo';
interface OperacionAlquiler {
  tipo: 'entrega' | 'devolucion';
  id: number;
  minimo: string;
  finExclusivo?: string;
}

@Component({
  selector: 'app-admin-usuarios',
  imports: [FormsModule, ReactiveFormsModule, DatePipe, DecimalPipe],
  templateUrl: './admin-usuarios.html',
  styleUrl: './admin-usuarios.css',
})
export class AdminUsuarios {
  private usuariosService = inject(UsuarioService);
  private categoriasService = inject(CategoriaService);
  private vehiculosService = inject(VehiculoService);
  private auth = inject(AuthService);
  private router = inject(Router);
  private modelosService = inject(ModeloVehiculoService);
  private reservasService = inject(ReservaService);
  private alquileresService = inject(AlquilerService);
  private dialogoAlquiler = viewChild<ElementRef<HTMLDialogElement>>('dialogoAlquiler');
  private fb = inject(FormBuilder).nonNullable;

  readonly areas = [
    'usuarios',
    'categorias',
    'modelos',
    'vehiculos',
    'reservas',
    'alquileres',
  ] as const;

  readonly etiquetas = {
    usuarios: 'Usuarios',
    categorias: 'Categorías',
    modelos: 'Modelos',
    vehiculos: 'Unidades',
    reservas: 'Reservas',
    alquileres: 'Alquileres',
  };

  readonly altas = {
    usuarios: 'Nuevo usuario',
    categorias: 'Nueva categoría',
    modelos: 'Nuevo modelo',
    vehiculos: 'Nueva unidad',
    reservas: '',
    alquileres: '',
  };

  area: (typeof this.areas)[number] = 'usuarios';

  modelos = signal<ModeloVehiculo[]>([]);
  opcionesModelo = signal<ModeloVehiculo[]>([]);
  reservas = signal<Reserva[]>([]);
  alquileres = signal<Alquiler[]>([]);

  readonly operacionAlquiler = signal<OperacionAlquiler | null>(null);

  usuarios = signal<UsuarioDTO[]>([]);
  categorias = signal<Categoria[]>([]);
  vehiculos = signal<Vehiculo[]>([]);
  opcionesCategoria = signal<Categoria[]>([]);
  cargando = signal(false);
  guardando = signal(false);
  error = signal('');
  exito = signal('');

  formularioAbierto = false;

  editandoId: number | null = null;

  readonly correo = signal('');
  readonly rol = signal('');
  readonly nombre = signal('');
  readonly marca = signal('');
  readonly categoriaFiltro = signal('');
  readonly busquedaMovimiento = signal('');
  readonly estadoMovimiento = signal('');

  readonly usuariosVisibles = computed(() =>
    this.usuarios().filter(
      (usuario) =>
        this.coincideTexto(usuario.correo, this.correo()) &&
        (!this.rol() || usuario.rol === this.rol()),
    ),
  );
  readonly categoriasVisibles = computed(() =>
    this.categorias().filter((categoria) => this.coincideTexto(categoria.nombre, this.nombre())),
  );
  readonly modelosVisibles = computed(() =>
    this.modelos().filter(
      (modelo) =>
        this.coincideTexto(modelo.marca + ' ' + modelo.modelo, this.marca()) &&
        (!this.categoriaFiltro() || modelo.categoriaNombre === this.categoriaFiltro()),
    ),
  );
  readonly vehiculosVisibles = computed(() =>
    this.vehiculos().filter((vehiculo) => this.coincideTexto(vehiculo.marca, this.marca())),
  );
  readonly reservasVisibles = computed(() =>
    this.reservas().filter((reserva) => this.coincideMovimiento(reserva, reserva.vehiculoPlaca)),
  );
  readonly alquileresVisibles = computed(() =>
    this.alquileres().filter((alquiler) =>
      this.coincideMovimiento(alquiler, this.placaAlquiler(alquiler.reservaId)),
    ),
  );

  estadosMovimiento(): readonly string[] {
    return this.area === 'reservas'
      ? ['PENDIENTE', 'CONFIRMADA', 'CANCELADA', 'VENCIDA']
      : ['ACTIVO', 'FINALIZADO'];
  }

  readonly fechaAlquiler = this.fb.control('', Validators.required);

  readonly usuarioForm = this.fb.group(this.usuarioVacio());

  readonly categoriaForm = this.fb.group({
    nombre: ['', [Validators.required, Validators.pattern(/\S/)]],
    descripcion: '',
  });

  readonly modeloForm = this.fb.group({
    marca: ['', [Validators.required, Validators.pattern(/\S/)]],
    modelo: ['', [Validators.required, Validators.pattern(/\S/)]],
    anio: [
      new Date().getFullYear(),
      [Validators.required, Validators.min(1900), Validators.max(2100)],
    ],
    capacidad: [5, [Validators.required, Validators.min(1)]],
    transmision: ['Automática', Validators.required],
    precioDia: [1, [Validators.required, Validators.min(0.01)]],
    imagenUrl: '',
    categoriaId: [0, [Validators.required, Validators.min(1)]],
  });

  readonly vehiculoForm = this.fb.group({
    placa: ['', [Validators.required, Validators.pattern(/\S/)]],
    estado: this.fb.control<Vehiculo['estado']>('DISPONIBLE'),
    modeloVehiculoId: [0, [Validators.required, Validators.min(1)]],
  });

  constructor() {
    afterRenderEffect(() => {
      const dialogo = this.dialogoAlquiler()?.nativeElement;
      const operacion = this.operacionAlquiler();
      if (operacion && dialogo && !dialogo.open) dialogo.showModal?.();
      else if (!operacion && dialogo?.open) dialogo.close();
    });
    this.cargar();
    this.cargarCategorias();
  }

  get formulario() {
    if (this.area === 'usuarios') {
      return this.usuarioForm;
    }
    if (this.area === 'categorias') {
      return this.categoriaForm;
    }
    return this.area === 'modelos' ? this.modeloForm : this.vehiculoForm;
  }

  cantidad(): number {
    return {
      usuarios: this.usuariosVisibles,
      categorias: this.categoriasVisibles,
      modelos: this.modelosVisibles,
      vehiculos: this.vehiculosVisibles,
      reservas: this.reservasVisibles,
      alquileres: this.alquileresVisibles,
    }[this.area]().length;
  }

  estadisticas(): { nombre: string; valor: number }[] {
    if (this.area === 'usuarios') {
      return [
        { nombre: 'Usuarios en lista', valor: this.usuariosVisibles().length },
        {
          nombre: 'Clientes activos en lista',
          valor: this.usuariosVisibles().filter((u) => u.rol === 'USER' && u.estado).length,
        },
        {
          nombre: 'Clientes inactivos en lista',
          valor: this.usuariosVisibles().filter((u) => u.rol === 'USER' && !u.estado).length,
        },
      ];
    }
    if (this.area === 'categorias') {
      return [{ nombre: 'Categorías en lista', valor: this.categoriasVisibles().length }];
    }
    if (this.area === 'modelos' || this.area === 'reservas' || this.area === 'alquileres') {
      return [{ nombre: this.etiquetas[this.area] + ' en lista', valor: this.cantidad() }];
    }
    return [
      { nombre: 'Unidades en lista', valor: this.vehiculosVisibles().length },
      {
        nombre: 'Disponibles en lista',
        valor: this.vehiculosVisibles().filter((v) => v.estado === 'DISPONIBLE').length,
      },
      {
        nombre: 'Alquiladas en lista',
        valor: this.vehiculosVisibles().filter((v) => v.estado !== 'DISPONIBLE').length,
      },
    ];
  }

  cambiarArea(area: typeof this.area): void {
    if (this.cargando() || this.guardando()) {
      return;
    }
    this.area = area;
    this.busquedaMovimiento.set('');
    this.estadoMovimiento.set('');
    this.cancelar();
    this.error.set('');
    this.exito.set('');
    this.cargar();
    if (area === 'modelos') this.cargarCategorias();
    if (area === 'vehiculos') {
      this.modelosService
        .listar()
        .pipe(timeout(10000))
        .subscribe({
          next: (datos) => this.opcionesModelo.set(datos),
          error: (error) => this.fallo(error),
        });
    }
  }

  cargarCategorias(): void {
    this.categoriasService
      .listar()
      .pipe(timeout(10000))
      .subscribe({
        next: (datos) => this.opcionesCategoria.set(datos),
        error: (error) => this.fallo(error),
      });
  }

  cargar(): void {
    if (this.cargando()) {
      return;
    }
    this.cargando.set(true);
    this.error.set('');
    if (this.area === 'usuarios') {
      this.cargarLista(this.usuariosService.listar(), this.usuarios.set);
    } else if (this.area === 'categorias') {
      this.cargarLista(this.categoriasService.listar(), this.categorias.set);
    } else if (this.area === 'modelos') {
      this.cargarLista(this.modelosService.listar(), this.modelos.set);
    } else if (this.area === 'reservas' || this.area === 'alquileres') {
      forkJoin({
        reservas: this.reservasService.listar(),
        alquileres: this.alquileresService.listar(),
      })
        .pipe(
          timeout(10000),
          finalize(() => this.cargando.set(false)),
        )
        .subscribe({
          next: ({ reservas, alquileres }) => {
            this.reservas.set([...reservas].sort((a, b) => b.id - a.id));
            this.alquileres.set([...alquileres].sort((a, b) => b.id - a.id));
          },
          error: (error: unknown) => this.fallo(error),
        });
    } else {
      this.cargarLista(this.vehiculosService.listar(), this.vehiculos.set);
    }
  }

  nuevo(): void {
    this.cancelar();
    this.error.set('');
    this.exito.set('');
    this.usuarioForm.controls.password.setValidators([
      Validators.required,
      Validators.pattern(/\S/),
    ]);
    this.usuarioForm.reset();
    this.categoriaForm.reset();
    this.modeloForm.reset();
    this.vehiculoForm.reset();
    this.formularioAbierto = true;
  }

  editarUsuario(usuario: UsuarioDTO): void {
    this.nuevo();
    this.editandoId = usuario.id;
    const { id, ...datos } = usuario;
    this.usuarioForm.controls.password.clearValidators();
    this.usuarioForm.reset({ ...datos, password: '' });
  }

  editarCategoria(categoria: Categoria): void {
    this.nuevo();
    this.editandoId = categoria.id!;
    this.categoriaForm.reset({ nombre: categoria.nombre, descripcion: categoria.descripcion });
  }

  editarModelo(modelo: ModeloVehiculo): void {
    this.nuevo();
    this.editandoId = modelo.id;
    this.modeloForm.reset({ ...modelo, imagenUrl: modelo.imagenUrl ?? '' });
  }

  editarVehiculo(vehiculo: Vehiculo): void {
    this.nuevo();
    this.editandoId = vehiculo.id;
    this.vehiculoForm.reset(vehiculo);
  }

  gestionarReserva(reserva: Reserva, accion: 'confirmar' | 'cancelar'): void {
    if (this.guardando() || this.cargando()) {
      return;
    }
    if (accion === 'cancelar' && !window.confirm('¿Cancelar esta reserva?')) {
      return;
    }
    this.mutar(
      this.reservasService[accion](reserva.id),
      accion === 'confirmar' ? 'Reserva confirmada.' : 'Reserva cancelada.',
      false,
    );
  }

  get hoy(): string {
    return new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Lima' }).format(new Date());
  }

  tieneAlquiler(reservaId: number): boolean {
    return this.alquileres().some((alquiler) => alquiler.reservaId === reservaId);
  }

  alquilerAtrasado(alquiler: Alquiler): boolean {
    const fechaPrevista = this.reservas().find(
      (reserva) => reserva.id === alquiler.reservaId,
    )?.fechaFin;
    return alquiler.estado === 'ACTIVO' && !!fechaPrevista && fechaPrevista < this.hoy;
  }

  placaAlquiler(reservaId: number): string {
    return this.reservas().find((reserva) => reserva.id === reservaId)?.vehiculoPlaca ?? '—';
  }

  puedeRegistrarEntrega(reserva: Reserva): boolean {
    const hoy = this.hoy;
    return (
      reserva.estado === 'CONFIRMADA' &&
      !this.tieneAlquiler(reserva.id) &&
      reserva.fechaInicio <= hoy &&
      hoy < reserva.fechaFin
    );
  }

  registrarEntrega(reserva: Reserva): void {
    if (this.guardando() || !this.puedeRegistrarEntrega(reserva)) {
      return;
    }
    this.abrirAlquiler({
      tipo: 'entrega',
      id: reserva.id,
      minimo: reserva.fechaInicio,
      finExclusivo: reserva.fechaFin,
    });
  }

  registrarDevolucion(alquiler: Alquiler): void {
    if (alquiler.estado !== 'ACTIVO' || this.guardando()) {
      return;
    }
    this.abrirAlquiler({ tipo: 'devolucion', id: alquiler.id, minimo: alquiler.fechaEntrega });
  }

  cerrarAlquiler(event?: Event): void {
    event?.preventDefault();
    if (this.guardando()) {
      return;
    }
    this.error.set('');
    this.operacionAlquiler.set(null);
  }

  guardarAlquiler(): void {
    const operacion = this.operacionAlquiler();
    if (!operacion || this.guardando() || this.cargando()) {
      return;
    }
    const fecha = this.fechaAlquiler.getRawValue();
    const entrega = operacion.tipo === 'entrega';
    if (
      this.fechaAlquiler.invalid ||
      fecha > this.hoy ||
      fecha < operacion.minimo ||
      (operacion.finExclusivo && fecha >= operacion.finExclusivo)
    ) {
      this.error.set(
        entrega
          ? 'Ingresa una fecha válida de entrega dentro del periodo reservado y hasta hoy.'
          : 'Ingresa una fecha válida de devolución entre la entrega y hoy.',
      );
      return;
    }
    const solicitud = entrega
      ? this.alquileresService.iniciar(operacion.id, fecha)
      : this.alquileresService.finalizar(operacion.id, fecha);
    this.mutar(
      solicitud,
      entrega ? 'Entrega registrada.' : 'Devolución registrada. La unidad está disponible.',
      false,
    );
  }

  cancelar(): void {
    this.formularioAbierto = false;
    this.editandoId = null;
  }

  imagenFallida(event: Event): void {
    const imagen = event.target as HTMLImageElement;
    const respaldo = '/imagenes/auto-compacto.jpg';
    if (imagen.getAttribute('src') !== respaldo) imagen.src = respaldo;
  }

  guardar(): void {
    if (this.guardando() || this.cargando()) {
      return;
    }
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      this.error.set('Revisa los campos obligatorios y los formatos indicados.');
      return;
    }
    let operacion: Observable<unknown>;
    if (this.area === 'usuarios') {
      const usuario = this.usuarioForm.getRawValue();
      const datos = {
        ...usuario,
        nombres: usuario.nombres.trim(),
        apellidos: usuario.apellidos.trim(),
        correo: usuario.correo.trim(),
      };
      operacion =
        this.editandoId === null
          ? this.usuariosService.crear(datos)
          : this.usuariosService.actualizar(this.editandoId, datos);
    } else if (this.area === 'categorias') {
      const categoria = this.categoriaForm.getRawValue();
      const datos = {
        nombre: categoria.nombre.trim(),
        descripcion: categoria.descripcion.trim(),
      };
      operacion =
        this.editandoId === null
          ? this.categoriasService.crear(datos)
          : this.categoriasService.actualizar(this.editandoId, datos);
    } else if (this.area === 'modelos') {
      const datos = this.modeloForm.getRawValue();
      operacion =
        this.editandoId === null
          ? this.modelosService.crear(datos)
          : this.modelosService.actualizar(this.editandoId, datos);
    } else if (this.area === 'vehiculos') {
      const datos = this.vehiculoForm.getRawValue();
      operacion =
        this.editandoId === null
          ? this.vehiculosService.crear(datos)
          : this.vehiculosService.actualizar(this.editandoId, datos);
    } else {
      return;
    }
    const propiaCuenta = this.area === 'usuarios' && this.esCuentaActual(this.editandoId);
    this.mutar(operacion, 'Registro guardado correctamente.', propiaCuenta);
  }

  eliminar(id: number, etiqueta: string): void {
    if (
      this.guardando() ||
      this.cargando() ||
      !window.confirm('¿Eliminar ' + etiqueta + '? Esta acción no se puede deshacer.')
    ) {
      return;
    }
    const operacion =
      this.area === 'usuarios'
        ? this.usuariosService.eliminar(id)
        : this.area === 'categorias'
          ? this.categoriasService.eliminar(id)
          : this.area === 'modelos'
            ? this.modelosService.eliminar(id)
            : this.vehiculosService.eliminar(id);
    this.mutar(
      operacion,
      'Registro eliminado correctamente.',
      this.area === 'usuarios' && this.esCuentaActual(id),
    );
  }

  private usuarioVacio(): UsuarioRequest {
    return {
      nombres: '',
      apellidos: '',
      dni: '',
      telefono: '',
      correo: '',
      password: '',
      rol: 'USER',
      estado: true,
    };
  }

  private coincideMovimiento(movimiento: Reserva | Alquiler, placa: string): boolean {
    const estado = this.estadoMovimiento();
    const texto = this.busquedaMovimiento();
    const datos = [
      movimiento.usuarioNombre,
      movimiento.vehiculoMarca + ' ' + movimiento.vehiculoModelo,
      placa,
    ];
    return (
      (!estado || movimiento.estado === estado) &&
      (!texto.trim() || datos.some((dato) => this.coincideTexto(dato, texto)))
    );
  }

  private coincideTexto(valor: string, filtro: string): boolean {
    return valor.toLowerCase().includes(filtro.trim().toLowerCase());
  }

  private fallo(error: unknown): void {
    this.error.set(mensajeError(error));
    if (error instanceof HttpErrorResponse && error.status === 401) {
      this.formularioAbierto = false;
    }
  }

  private cargarLista<T>(consulta: Observable<T[]>, asignar: (datos: T[]) => void): void {
    consulta
      .pipe(
        timeout(10000),
        finalize(() => this.cargando.set(false)),
      )
      .subscribe({
        next: asignar,
        error: (error: unknown) => {
          asignar([]);
          this.fallo(error);
        },
      });
  }

  private abrirAlquiler(operacion: OperacionAlquiler): void {
    this.error.set('');
    this.exito.set('');
    this.fechaAlquiler.reset(this.hoy);
    this.operacionAlquiler.set(operacion);
  }

  private esCuentaActual(id: number | null): boolean {
    return (
      id !== null &&
      this.usuarios().some(
        (usuario) => usuario.id === id && usuario.correo === this.auth.obtenerCorreo(),
      )
    );
  }

  private mutar(operacion: Observable<unknown>, mensaje: string, propiaCuenta: boolean): void {
    this.guardando.set(true);
    this.error.set('');
    this.exito.set('');
    operacion
      .pipe(
        timeout(10000),
        finalize(() => this.guardando.set(false)),
      )
      .subscribe({
        next: () => {
          if (propiaCuenta) {
            this.auth.logout();
            this.router.navigate(['/login']);
            return;
          }
          this.cancelar();
          this.operacionAlquiler.set(null);
          this.exito.set(mensaje);
          this.cargar();
          if (this.area === 'categorias') this.cargarCategorias();
        },
        error: (error) => this.fallo(error),
      });
  }
}
