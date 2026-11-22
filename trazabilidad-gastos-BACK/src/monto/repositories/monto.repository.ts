import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { MontoMensual } from './entities';

export interface MontoTotalProducto {
  productoId: string;
  ingresos: string;
  gastos: string;
  transferenciasEntrada: string;
  transferenciasSalida: string;
}

@Injectable()
export class MontoRepository {
  constructor(
    @InjectRepository(MontoMensual) private readonly repository: Repository<MontoMensual>,
    private readonly dataSource: DataSource,
  ) {}

  sumGastosPorCategoria(productoId: string, desde: string, hasta: string) {
    return this.dataSource.query(
      `SELECT categoria_id AS "categoriaId", SUM(monto)::text AS monto
      FROM movimientos
      WHERE producto_id = $1
        AND tipo = 'gasto'
        AND fecha_movimiento >= $2::date
        AND fecha_movimiento <= $3::date
      GROUP BY categoria_id
      ORDER BY SUM(monto) DESC`,
      [productoId, desde.slice(0, 10), hasta.slice(0, 10)],
    ) as Promise<Array<{ categoriaId: string | null; monto: string }>>;
  }

  findBetween(desde?: string, hasta?: string, productoId?: string) {
    const query = this.repository.createQueryBuilder('monto').orderBy('monto.periodo', 'ASC');

    if (desde) query.andWhere('monto.periodo >= :desde', { desde: `${desde}-01` });
    if (hasta) query.andWhere('monto.periodo <= :hasta', { hasta: `${hasta}-01` });
    if (productoId) query.andWhere('monto.productoId = :productoId', { productoId });

    return query.getMany();
  }

  async sumAllByProducto(): Promise<MontoTotalProducto[]> {
    return this.repository
      .createQueryBuilder('monto')
      .select('monto.productoId', 'productoId')
      .addSelect('COALESCE(SUM(monto.ingresos), 0)::text', 'ingresos')
      .addSelect('COALESCE(SUM(monto.gastos), 0)::text', 'gastos')
      .addSelect('COALESCE(SUM(monto.transferenciasEntrada), 0)::text', 'transferenciasEntrada')
      .addSelect('COALESCE(SUM(monto.transferenciasSalida), 0)::text', 'transferenciasSalida')
      .groupBy('monto.productoId')
      .getRawMany<MontoTotalProducto>();
  }

  async backfillIfEmpty() {
    if ((await this.repository.count()) > 0) return;

    await this.repository.query(
      `INSERT INTO montos_mensuales (
        producto_id, periodo, ingresos, gastos, transferencias_entrada, transferencias_salida
      )
      SELECT producto_id, date_trunc('month', fecha_movimiento)::date,
        COALESCE(SUM(CASE WHEN tipo = 'ingreso' THEN monto ELSE 0 END), 0),
        COALESCE(SUM(CASE WHEN tipo = 'gasto' THEN monto ELSE 0 END), 0),
        COALESCE(SUM(CASE WHEN tipo = 'transferencia_entrada' THEN monto ELSE 0 END), 0),
        COALESCE(SUM(CASE WHEN tipo = 'transferencia_salida' THEN monto ELSE 0 END), 0)
      FROM movimientos
      GROUP BY producto_id, date_trunc('month', fecha_movimiento)::date
      ON CONFLICT (producto_id, periodo) DO NOTHING`,
    );
  }

  async refreshMonth(manager: EntityManager, productoId: string, fechaMovimiento: string) {
    const periodo = `${fechaMovimiento.slice(0, 7)}-01`;
    const [year, month] = periodo.split('-').map(Number);
    const siguientePeriodo = new Date(Date.UTC(year, month, 1)).toISOString().slice(0, 10);

    await manager.query('SELECT pg_advisory_xact_lock(hashtext($1), hashtext($2))', [productoId, periodo]);
    await manager.query(
      `INSERT INTO montos_mensuales (
        producto_id, periodo, ingresos, gastos, transferencias_entrada, transferencias_salida
      )
      SELECT $1, $2::date,
        COALESCE(SUM(CASE WHEN tipo = 'ingreso' THEN monto ELSE 0 END), 0),
        COALESCE(SUM(CASE WHEN tipo = 'gasto' THEN monto ELSE 0 END), 0),
        COALESCE(SUM(CASE WHEN tipo = 'transferencia_entrada' THEN monto ELSE 0 END), 0),
        COALESCE(SUM(CASE WHEN tipo = 'transferencia_salida' THEN monto ELSE 0 END), 0)
      FROM movimientos
      WHERE producto_id = $1
        AND fecha_movimiento >= $2::date
        AND fecha_movimiento < $3::date
      ON CONFLICT (producto_id, periodo) DO UPDATE SET
        ingresos = EXCLUDED.ingresos,
        gastos = EXCLUDED.gastos,
        transferencias_entrada = EXCLUDED.transferencias_entrada,
        transferencias_salida = EXCLUDED.transferencias_salida`,
      [productoId, periodo, siguientePeriodo],
    );
  }
}
