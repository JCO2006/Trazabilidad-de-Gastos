import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'crypto';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { MontoRepository } from '@monto/repositories';
import { ProductoRepository } from '@producto/repositories';
import { CreateTransferenciaDto, QueryMovimientoDto } from '../dto';
import { Movimiento, TipoMovimiento } from './entities';

type ProductoExistente = NonNullable<Awaited<ReturnType<ProductoRepository['findById']>>>;

@Injectable()
export class MovimientoRepository {
  constructor(
    @InjectRepository(Movimiento) private readonly repository: Repository<Movimiento>,
    private readonly montoRepository: MontoRepository,
    private readonly productoRepository: ProductoRepository,
    private readonly dataSource: DataSource,
  ) {}

  create(data: Partial<Movimiento>) {
    return this.repository.create(data);
  }

  save(movimiento: Movimiento) {
    return this.dataSource.transaction(async (manager) => {
      const repository = manager.getRepository(Movimiento);
      const previous = movimiento.id ? await repository.findOneBy({ id: movimiento.id }) : null;
      const saved = await repository.save(movimiento);
      await this.refreshAffectedMonths(manager, [previous, saved]);
      return saved;
    });
  }

  async findAll(filters: QueryMovimientoDto) {
    const pagina = filters.pagina ?? 1;
    const limite = filters.limite ?? 50;
    const query = this.repository.createQueryBuilder('movimiento').orderBy('movimiento.fechaMovimiento', 'DESC');

    if (filters.productoId) query.andWhere('movimiento.productoId = :productoId', { productoId: filters.productoId });
    if (filters.categoriaId) query.andWhere('movimiento.categoriaId = :categoriaId', { categoriaId: filters.categoriaId });
    if (filters.tipo) query.andWhere('movimiento.tipo = :tipo', { tipo: filters.tipo });
    if (filters.desde) query.andWhere('movimiento.fechaMovimiento >= :desde', { desde: filters.desde.slice(0, 10) });
    if (filters.hasta) query.andWhere('movimiento.fechaMovimiento <= :hasta', { hasta: filters.hasta.slice(0, 10) });

    const [data, total] = await query.skip((pagina - 1) * limite).take(limite).getManyAndCount();
    return { data, total, pagina, limite };
  }

  findById(id: string) {
    return this.repository.findOneBy({ id });
  }

  remove(movimiento: Movimiento) {
    return this.dataSource.transaction(async (manager) => {
      const repository = manager.getRepository(Movimiento);
      const current = await repository.findOneBy({ id: movimiento.id });
      if (!current) return;
      await repository.remove(current);
      await this.refreshAffectedMonths(manager, [current]);
    });
  }

  findProducto(id: string) {
    return this.productoRepository.findById(id);
  }

  async createTransferencia(data: CreateTransferenciaDto, origen: ProductoExistente, destino: ProductoExistente) {
    const transferenciaId = randomUUID();
    return this.dataSource.transaction(async (manager) => {
      const repository = manager.getRepository(Movimiento);
      const movimientos = await repository.save([
        repository.create({
          productoId: origen.id,
          fechaMovimiento: data.fechaMovimiento,
          monto: data.monto,
          tipo: TipoMovimiento.TRANSFERENCIA_SALIDA,
          descripcion: data.descripcion ?? null,
          categoriaId: null,
          transferenciaId,
        }),
        repository.create({
          productoId: destino.id,
          fechaMovimiento: data.fechaMovimiento,
          monto: data.monto,
          tipo: TipoMovimiento.TRANSFERENCIA_ENTRADA,
          descripcion: data.descripcion ?? null,
          categoriaId: null,
          transferenciaId,
        }),
      ]);
      await this.refreshAffectedMonths(manager, movimientos);
      return movimientos;
    });
  }

  deleteTransferencia(transferenciaId: string) {
    return this.dataSource.transaction(async (manager) => {
      const repository = manager.getRepository(Movimiento);
      const movimientos = await repository.findBy({ transferenciaId });
      if (!movimientos.length) return { affected: 0 };
      const result = await repository.delete({ transferenciaId });
      await this.refreshAffectedMonths(manager, movimientos);
      return result;
    });
  }

  private async refreshAffectedMonths(manager: EntityManager, movimientos: Array<Movimiento | null>) {
    const periods = new Map<string, Movimiento>();
    for (const movimiento of movimientos) {
      if (!movimiento) continue;
      periods.set(`${movimiento.productoId}:${movimiento.fechaMovimiento.slice(0, 7)}`, movimiento);
    }
    const affectedPeriods = Array.from(periods.values()).sort((left, right) => {
      const leftKey = `${left.productoId}:${left.fechaMovimiento.slice(0, 7)}`;
      const rightKey = `${right.productoId}:${right.fechaMovimiento.slice(0, 7)}`;
      return leftKey.localeCompare(rightKey);
    });
    for (const movimiento of affectedPeriods) {
      await this.montoRepository.refreshMonth(manager, movimiento.productoId, movimiento.fechaMovimiento);
    }
  }
}
