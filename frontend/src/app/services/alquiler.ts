import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { API_URL } from '../api-url';
import { Alquiler } from '../models';

@Injectable({ providedIn: 'root' })
export class AlquilerService {
  private http = inject(HttpClient);

  listar() {
    return this.http.get<Alquiler[]>(API_URL + '/alquileres');
  }

  iniciar(reservaId: number) {
    return this.http.post<Alquiler>(API_URL + '/alquileres', {
      reserva: { id: reservaId },
    });
  }

  finalizar(id: number) {
    return this.http.put<Alquiler>(API_URL + '/alquileres/' + id + '/finalizar', null);
  }
}
