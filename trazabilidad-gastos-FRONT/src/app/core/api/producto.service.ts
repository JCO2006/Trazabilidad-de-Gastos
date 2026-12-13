import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Producto } from '../modelos';

@Injectable({ providedIn: 'root' })
export class ProductoService {
  private http = inject(HttpClient);
  private url = '/api/producto';

  listar() { return this.http.get<Producto[]>(this.url); }
  obtener(id: string) { return this.http.get<Producto>(`${this.url}/${id}`); }
  crear(dto: Partial<Producto>) { return this.http.post<Producto>(this.url, dto); }
}