/*
 los diferentes tipos de objetos en la app 

*/

export type TipoMovimiento =
  | 'ingreso'
  | 'gasto'
  | 'transferencia_entrada'
  | 'transferencia_salida';

export interface Producto {
  id: string;
  nombre: string;
  descripcion: string | null;
  moneda: string;
  saldoInicial: string;
  tasaRendimiento: string;
}

export interface Categoria {
  id: string;
  nombre: string;
  activa: boolean;
}

export interface Movimiento {
  id: string;
  fechaMovimiento: string;
  monto: string;
  tipo: TipoMovimiento;
  descripcion: string | null;
  productoId: string;
  categoriaId: string | null;
  transferenciaId: string | null;
}

export interface Paginado<T> {
  data: T[];
  total: number;
  pagina: number;
  limite: number;
}

export interface FiltroMovimientos {
  productoId?: string;
  desde?: string;
  hasta?: string;
  categoriaId?: string;
  tipo?: TipoMovimiento;
  pagina?: number;
  limite?: number;
}

export interface ResumenProducto {
  id: string;
  nombre: string;
  descripcion: string | null;
  moneda: string;
  saldoActual: string;
  ingresosPeriodo: string;
  gastosPeriodo: string;
}

export interface ResumenMoneda {
  moneda: string;
  saldoActual: string;
  ingresosPeriodo: string;
  gastosPeriodo: string;
}

export interface Resumen {
  desde: string | null;
  hasta: string | null;
  porMoneda: ResumenMoneda[];
  productos: ResumenProducto[];
}

export interface GastoCategoria {
  categoriaId: string | null;
  monto: string;
}