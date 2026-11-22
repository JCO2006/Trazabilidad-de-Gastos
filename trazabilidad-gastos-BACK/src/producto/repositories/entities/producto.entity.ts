import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('productos')
export class Producto {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100 })
  nombre: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  descripcion: string | null;

  @Column({ length: 3 })
  moneda: string;

  @Column({ name: 'saldo_inicial', type: 'numeric', precision: 19, scale: 4, default: 0 })
  saldoInicial: string;

  @Column({ name: 'tasa_rendimiento', type: 'numeric', precision: 9, scale: 6, default: 0 })
  tasaRendimiento: string;
}
