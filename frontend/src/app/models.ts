export interface UsuarioDTO {
  id: number;
  nombres: string;
  apellidos: string;
  dni: string;
  telefono: string;
  correo: string;
  rol: 'USER' | 'ADMIN';
  estado: boolean;
}
export type RegistroRequest = Omit<UsuarioDTO, 'id' | 'rol' | 'estado'> & { password: string };
export type UsuarioRequest = Omit<UsuarioDTO, 'id'> & { password: string };
export type PerfilUpdateRequest = Pick<UsuarioDTO, 'nombres' | 'apellidos' | 'telefono'>;
export interface Categoria {
  id?: number;
  nombre: string;
  descripcion: string;
}
export interface ModeloVehiculo {
  id: number;
  marca: string;
  modelo: string;
  anio: number;
  capacidad: number;
  transmision: string;
  precioDia: number;
  imagenUrl: string;
  categoriaId: number;
  categoriaNombre: string;
  cantidadUnidades: number;
}
export type ModeloVehiculoRequest = Omit<
  ModeloVehiculo,
  'id' | 'categoriaNombre' | 'cantidadUnidades'
>;

export interface Vehiculo {
  id: number;
  placa: string;
  estado: 'DISPONIBLE' | 'ALQUILADO';
  modeloVehiculoId: number;
  marca: string;
  modelo: string;
}
export type VehiculoRequest = Pick<Vehiculo, 'placa' | 'estado' | 'modeloVehiculoId'>;

export interface LoginRequest {
  correo: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  correo: string;
  rol: UsuarioDTO['rol'];
}

export interface ReservaRequest {
  modeloVehiculoId: number;
  fechaInicio: string;
  fechaFin: string;
}

export interface Reserva {
  id: number;
  usuarioId: number;
  usuarioNombre: string;
  vehiculoId: number;
  vehiculoPlaca: string;
  modeloVehiculoId: number;
  vehiculoMarca: string;
  vehiculoModelo: string;
  fechaInicio: string;
  fechaFin: string;
  costoEstimado: number;
  estado: 'PENDIENTE' | 'CONFIRMADA' | 'CANCELADA' | 'VENCIDA';
}

export interface Alquiler {
  id: number;
  reservaId: number;
  usuarioNombre: string;
  vehiculoMarca: string;
  vehiculoModelo: string;
  fechaEntrega: string;
  fechaDevolucion: string | null;
  estado: 'ACTIVO' | 'FINALIZADO';
}
