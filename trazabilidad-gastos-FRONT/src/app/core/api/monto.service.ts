import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { GastoCategoria, Resumen } from '../modelos';

@Injectable({ providedIn: 'root' })
export class MontoService {
  private http = inject(HttpClient);
  private url = '/api/monto';

  resumen(desde?: string, hasta?: string) {
    let params = new HttpParams();
    if (desde) params = params.set('desde', desde);
    if (hasta) params = params.set('hasta', hasta);
    return this.http.get<Resumen>(`${this.url}/resumen`, { params });
  }

  gastosPorCategoria(productoId: string, desde: string, hasta: string) {
    const params = new HttpParams().set('productoId', productoId).set('desde', desde).set('hasta', hasta);
    return this.http.get<GastoCategoria[]>(`${this.url}/gastos-por-categoria`, { params });
  }
}