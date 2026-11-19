import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { switchMap } from 'rxjs';
import { API_URL } from '../api-url';
import { Reserva, ReservaRequest } from '../models';
import { AuthService } from './auth';

@Injectable({ providedIn: 'root' })
export class ReservaService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);

  crear(modeloVehiculoId: number, fechas: Pick<ReservaRequest, 'fechaInicio' | 'fechaFin'>) {
    return this.http.post<Reserva>(API_URL + '/reservas', {
      modeloVehiculoId,
      ...fechas,
    } satisfies ReservaRequest);
  }

  listar() {
    return this.http.get<Reserva[]>(API_URL + '/reservas');
  }
  confirmar(id: number) {
    return this.http.put<Reserva>(API_URL + '/reservas/' + id + '/confirmar', null);
  }
  cancelar(id: number) {
    return this.http.put<Reserva>(API_URL + '/reservas/' + id + '/cancelar', null);
  }

  listarPropias() {
    return this.auth
      .consultarMe()
      .pipe(switchMap(({ id }) => this.http.get<Reserva[]>(`${API_URL}/reservas/usuario/${id}`)));
  }
}
