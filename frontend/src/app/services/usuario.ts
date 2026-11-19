import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_URL } from '../api-url';
import { UsuarioDTO, UsuarioRequest } from '../models';
@Injectable({ providedIn: 'root' })
export class UsuarioService {
  private http = inject(HttpClient);
  listar() {
    return this.http.get<UsuarioDTO[]>(`${API_URL}/usuarios`);
  }
  obtener(id: number) {
    return this.http.get<UsuarioDTO | null>(`${API_URL}/usuarios/${id}`);
  }
  buscarCorreo(valor: string) {
    return this.http.get<UsuarioDTO[]>(`${API_URL}/usuarios/correo`, {
      params: { valor },
    });
  }
  buscarRol(valor: string) {
    return this.http.get<UsuarioDTO[]>(`${API_URL}/usuarios/rol`, {
      params: { valor },
    });
  }
  crear(datos: UsuarioRequest) {
    return this.http.post<UsuarioDTO>(`${API_URL}/usuarios`, datos);
  }
  actualizar(id: number, datos: UsuarioRequest) {
    return this.http.put<UsuarioDTO>(`${API_URL}/usuarios/${id}`, datos);
  }
  eliminar(id: number) {
    return this.http.delete<void>(`${API_URL}/usuarios/${id}`);
  }
}
