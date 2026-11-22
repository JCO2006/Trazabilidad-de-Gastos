import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Categoria } from '@categoria/repositories/entities';
import { Producto } from '@producto/repositories/entities';

export enum TipoMovimiento {
  INGRESO = 'ingreso',
  GASTO = 'gasto',
  TRANSFERENCIA_ENTRADA = 'transferencia_entrada',
  TRANSFERENCIA_SALIDA = 'transferencia_salida',
}

@Entity('movimientos')
@Index('idx_movimientos_producto_fecha', ['productoId', 'fechaMovimiento'])
@Index('idx_movimientos_categoria_fecha', ['categoriaId', 'fechaMovimiento'])
export class Movimiento {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'fecha_movimiento', type: 'date' })
  fechaMovimiento: string;

  // PostgreSQL numeric is returned as a string by pg to preserve exact precision.
  @Column({ type: 'numeric', precision: 19, scale: 4 })
  monto: string;

  @Column({ type: 'enum', enum: TipoMovimiento })
  tipo: TipoMovimiento;

  @Column({ type: 'text', nullable: true })
  descripcion: string | null;

  @ManyToOne(() => Producto, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'producto_id' })
  producto: Producto;

  @Column({ name: 'producto_id', type: 'uuid' })
  productoId: string;

  @ManyToOne(() => Categoria, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'categoria_id' })
  categoria: Categoria | null;

  @Column({ name: 'categoria_id', type: 'uuid', nullable: true })
  categoriaId: string | null;

  @Column({ name: 'transferencia_id', type: 'uuid', nullable: true })
  transferenciaId: string | null;
}
