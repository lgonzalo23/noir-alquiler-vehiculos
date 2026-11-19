import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_URL } from '../api-url';
import { Categoria } from '../models';
@Injectable({ providedIn: 'root' })
export class CategoriaService {
  private http = inject(HttpClient);
  listar() {
    return this.http.get<Categoria[]>(`${API_URL}/categorias`);
  }
  obtener(id: number) {
    return this.http.get<Categoria | null>(`${API_URL}/categorias/${id}`);
  }
  buscarNombre(valor: string) {
    return this.http.get<Categoria[]>(`${API_URL}/categorias/nombre`, { params: { valor } });
  }

  crear(datos: Categoria) {
    return this.http.post<Categoria>(`${API_URL}/categorias`, datos);
  }
  actualizar(id: number, datos: Categoria) {
    return this.http.put<Categoria>(`${API_URL}/categorias/${id}`, datos);
  }
  eliminar(id: number) {
    return this.http.delete<void>(`${API_URL}/categorias/${id}`);
  }
}
