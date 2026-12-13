import { HttpErrorResponse } from '@angular/common/http';

export function mensajeError(e: unknown): string {
    
  if (e instanceof HttpErrorResponse) {
    const m = e.error?.message;
    if (Array.isArray(m)) return m.join(' · ');
    if (typeof m === 'string') return m;
  }
  return 'No se pudo completar la operación';
}