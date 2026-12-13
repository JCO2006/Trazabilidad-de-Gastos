import { Injectable, inject, signal } from '@angular/core';
import { Producto } from './modelos';
import { ProductoService } from './api/producto.service';

@Injectable({ providedIn: 'root' })
export class ProductosStore {
  private api = inject(ProductoService);
  readonly productos = signal<Producto[]>([]);
  readonly cargando = signal(false);

  constructor() {
    this.cargar();
  }

  cargar() {
    this.cargando.set(true);
    this.api.listar().subscribe({
      next: (lista) => {
        this.productos.set(lista);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }
}