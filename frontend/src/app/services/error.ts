import { HttpErrorResponse } from '@angular/common/http';
import { TimeoutError } from 'rxjs';

export function mensajeError(
  error: unknown,
  fallback = 'No se pudo completar la operación.',
): string {
  if (error instanceof TimeoutError) {
    return 'El servidor está tardando demasiado. Inténtalo nuevamente.';
  }
  if (!(error instanceof HttpErrorResponse)) {
    return fallback;
  }

  switch (error.status) {
    case 0:
      return 'No se pudo conectar con el servidor.';
    case 401:
      return 'Tu sesión no es válida. Inicia sesión nuevamente.';
    case 403:
      return 'No tienes permisos para realizar esta acción.';
    case 404:
      return 'No se encontró el recurso solicitado.';
    case 400:
    case 409:
    case 422: {
      const texto: unknown =
        typeof error.error === 'string'
          ? error.error
          : (error.error?.mensaje ?? error.error?.message ?? error.error?.detail);
      if (
        typeof texto === 'string' &&
        texto.trim() &&
        texto.length <= 250 &&
        !/[<>\r\n]|exception|stacktrace|org\.springframework|java\./i.test(texto)
      ) {
        return texto;
      }
      return error.status === 409
        ? 'Los datos ya existen o están asociados a otros registros.'
        : 'Revisa los datos ingresados e inténtalo nuevamente.';
    }
    default:
      return error.status >= 500 ? `${fallback} Ocurrió un error en el servidor.` : fallback;
  }
}
