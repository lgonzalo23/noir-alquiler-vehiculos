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

  iniciar(reservaId: number, fechaEntrega: string) {
    return this.http.post<Alquiler>(API_URL + '/alquileres', {
      reserva: { id: reservaId },
      fechaEntrega,
    });
  }

  finalizar(id: number, fechaDevolucion: string) {
    return this.http.put<Alquiler>(API_URL + '/alquileres/' + id + '/finalizar', {
      fechaDevolucion,
    });
  }
}
