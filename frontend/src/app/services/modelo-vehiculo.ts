import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_URL } from '../api-url';
import { ModeloVehiculo, ModeloVehiculoRequest } from '../models';

@Injectable({ providedIn: 'root' })
export class ModeloVehiculoService {
  private http = inject(HttpClient);

  listar(marca = '', categoria = '') {
    let params = new HttpParams();
    if (marca) params = params.set('marca', marca);
    if (categoria) params = params.set('categoria', categoria);
    return this.http.get<ModeloVehiculo[]>(`${API_URL}/modelos`, { params });
  }

  obtener(id: number) {
    return this.http.get<ModeloVehiculo>(`${API_URL}/modelos/${id}`);
  }

  crear(datos: ModeloVehiculoRequest) {
    return this.http.post<ModeloVehiculo>(`${API_URL}/modelos`, datos);
  }

  actualizar(id: number, datos: ModeloVehiculoRequest) {
    return this.http.put<ModeloVehiculo>(`${API_URL}/modelos/${id}`, datos);
  }

  eliminar(id: number) {
    return this.http.delete<void>(`${API_URL}/modelos/${id}`);
  }
}
