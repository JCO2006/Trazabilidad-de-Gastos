import { Component, computed, inject, input } from '@angular/core';
import { ProductosStore } from '../../core/productos.store';

@Component({
  selector: 'app-producto-detalle',
  template: `<h1>{{ producto()?.nombre }}</h1>`,
})
export class ProductoDetalle {
    
  private store = inject(ProductosStore);
  id = input.required<string>();
  producto = computed(() => this.store.productos().find((p) => p.id === this.id()));
}