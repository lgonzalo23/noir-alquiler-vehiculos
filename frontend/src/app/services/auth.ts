import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { finalize, map, switchMap, tap } from 'rxjs';
import { API_URL } from '../api-url';
import {
  LoginRequest,
  LoginResponse,
  PerfilUpdateRequest,
  RegistroRequest,
  UsuarioDTO,
} from '../models';

const SESSION_KEY = 'noir.jwt.session';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);

  private sesion = signal<LoginResponse | null>(this.leerSesion());

  private usuario = signal<UsuarioDTO | null>(null);

  login(correo: string, password: string) {
    const datos: LoginRequest = { correo, password };
    return this.http.post<LoginResponse>(`${API_URL}/auth/login`, datos).pipe(
      switchMap((sesion) => {
        this.guardarSesion(sesion);
        const actual = this.sesion();
        let completado = false;
        return this.consultarMe().pipe(
          map(() => {
            completado = true;
            return sesion;
          }),
          finalize(() => {
            if (!completado && this.sesion() === actual) this.logout();
          }),
        );
      }),
    );
  }

  guardarSesion({ token, correo, rol }: LoginResponse): void {
    const sesion = { token, correo, rol };
    if (!this.tokenVigente(token)) {
      this.logout();
      return;
    }
    localStorage.setItem(SESSION_KEY, JSON.stringify(sesion));
    this.sesion.set(sesion);
    this.usuario.set(null);
  }

  consultarMe() {
    const sesion = this.sesion();
    return this.http.get<UsuarioDTO>(`${API_URL}/auth/me`).pipe(
      tap((usuario) => {
        if (sesion && this.sesion() === sesion) this.usuario.set(usuario);
      }),
    );
  }

  actualizarMe(datos: PerfilUpdateRequest) {
    const sesion = this.sesion();
    return this.http.put<UsuarioDTO>(`${API_URL}/auth/me`, datos).pipe(
      tap((usuario) => {
        if (sesion && this.sesion() === sesion) this.usuario.set(usuario);
      }),
    );
  }

  registrar(datos: RegistroRequest) {
    return this.http.post<UsuarioDTO>(`${API_URL}/registro`, datos);
  }

  obtenerToken(): string | null {
    const token = this.sesion()?.token;
    return token && this.tokenVigente(token) ? token : null;
  }

  obtenerCorreo(): string | null {
    return this.estaAutenticado() ? (this.sesion()?.correo ?? null) : null;
  }

  obtenerRol(): UsuarioDTO['rol'] | null {
    return this.estaAutenticado() ? (this.sesion()?.rol ?? null) : null;
  }

  estaAutenticado(): boolean {
    return Boolean(this.obtenerToken());
  }

  esAdmin(): boolean {
    return this.obtenerRol() === 'ADMIN';
  }

  obtenerUsuario(): UsuarioDTO | null {
    return this.estaAutenticado() ? this.usuario() : null;
  }

  invalidarSesion(token: string | null): boolean {
    const sesion = this.sesion();
    if (!sesion || (token === null ? this.estaAutenticado() : sesion.token !== token)) {
      return false;
    }
    this.logout();
    return true;
  }

  logout(): void {
    localStorage.removeItem(SESSION_KEY);
    this.sesion.set(null);
    this.usuario.set(null);
  }

  private leerSesion(): LoginResponse | null {
    sessionStorage.removeItem('noir.basic.session');
    sessionStorage.removeItem(SESSION_KEY);
    try {
      const datos: LoginResponse | null = JSON.parse(localStorage.getItem(SESSION_KEY) ?? 'null');
      if (
        datos &&
        typeof datos.token === 'string' &&
        this.tokenVigente(datos.token) &&
        typeof datos.correo === 'string' &&
        ['USER', 'ADMIN'].includes(datos.rol)
      ) {
        return datos;
      }
    } catch {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    localStorage.removeItem(SESSION_KEY);
    return null;
  }

  private tokenVigente(token: string): boolean {
    const partes = token.split('.');
    if (partes.length !== 3 || partes.some((parte) => !/^[A-Za-z0-9_-]+$/.test(parte))) {
      return false;
    }
    try {
      const payload = JSON.parse(atob(partes[1].replace(/-/g, '+').replace(/_/g, '/')));
      const expiracion: unknown = payload?.exp;
      return (
        typeof expiracion === 'number' &&
        Number.isFinite(expiracion) &&
        expiracion > Date.now() / 1000
      );
    } catch {
      return false;
    }
  }
}
