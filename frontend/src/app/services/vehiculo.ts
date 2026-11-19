import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_URL } from '../api-url';
import { Vehiculo, VehiculoRequest } from '../models';
@Injectable({ providedIn: 'root' })
export class VehiculoService {
  private http = inject(HttpClient);
  listar() {
    return this.http.get<Vehiculo[]>(`${API_URL}/vehiculos`);
  }
  obtener(id: number) {
    return this.http.get<Vehiculo | null>(`${API_URL}/vehiculos/${id}`);
  }
  buscarMarca(nombre: string) {
    return this.http.get<Vehiculo[]>(`${API_URL}/vehiculos/marca`, { params: { nombre } });
  }
  buscarCategoria(nombre: string) {
    return this.http.get<Vehiculo[]>(`${API_URL}/vehiculos/categoria`, { params: { nombre } });
  }
  crear(datos: VehiculoRequest) {
    return this.http.post<Vehiculo>(`${API_URL}/vehiculos`, datos);
  }
  actualizar(id: number, datos: VehiculoRequest) {
    return this.http.put<Vehiculo>(`${API_URL}/vehiculos/${id}`, datos);
  }
  eliminar(id: number) {
    return this.http.delete<void>(`${API_URL}/vehiculos/${id}`);
  }
}
