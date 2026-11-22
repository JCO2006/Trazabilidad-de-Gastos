import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { Producto } from '@producto/repositories/entities';

@Entity('montos_mensuales')
@Index('idx_montos_mensuales_periodo', ['periodo'])
export class MontoMensual {
  @PrimaryColumn({ name: 'producto_id', type: 'uuid' })
  productoId: string;

  @ManyToOne(() => Producto, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'producto_id', referencedColumnName: 'id' })
  producto: Producto;

  @PrimaryColumn({ type: 'date' })
  periodo: string;

  @Column({ type: 'numeric', precision: 19, scale: 4, default: 0 })
  ingresos: string;

  @Column({ type: 'numeric', precision: 19, scale: 4, default: 0 })
  gastos: string;

  @Column({ name: 'transferencias_entrada', type: 'numeric', precision: 19, scale: 4, default: 0 })
  transferenciasEntrada: string;

  @Column({ name: 'transferencias_salida', type: 'numeric', precision: 19, scale: 4, default: 0 })
  transferenciasSalida: string;
}
