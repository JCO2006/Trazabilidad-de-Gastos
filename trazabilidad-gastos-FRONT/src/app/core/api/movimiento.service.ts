import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { FiltroMovimientos, Movimiento, Paginado } from '../modelos';

@Injectable({ providedIn: 'root' })
export class MovimientoService {
  private http = inject(HttpClient);
  private url = '/api/movimiento';

  listar(filtro: FiltroMovimientos = {}) {
    let params = new HttpParams();
    for (const [clave, valor] of Object.entries(filtro)) {
      if (valor !== undefined && valor !== null) params = params.set(clave, String(valor));
    }
    return this.http.get<Paginado<Movimiento>>(this.url, { params });
  }

  crear(dto: Partial<Movimiento>) { 
    return this.http.post<Movimiento>(this.url, dto); 
  }

  eliminar(id: string) { 
    return this.http.delete<void>(`${this.url}/${id}`); 
  }


  eliminarTransferencia(transferenciaId: string) {
    return this.http.delete<void>(`${this.url}/transferencias/${transferenciaId}`);
  }
}