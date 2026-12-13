import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Categoria } from '../modelos';

@Injectable({ providedIn: 'root' })
export class CategoriaService {
  private http = inject(HttpClient);
  private url = '/api/categoria';

  listar() { return this.http.get<Categoria[]>(this.url); }
  crear(dto: Partial<Categoria>) { return this.http.post<Categoria>(this.url, dto); }
}