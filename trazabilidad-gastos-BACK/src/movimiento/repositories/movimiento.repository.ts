import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'crypto';
import { DataSource, Repository } from 'typeorm';
import { ProductoRepository } from '@producto/repositories';
import { CreateTransferenciaDto } from '../dto';
import { Movimiento, TipoMovimiento } from './entities';

type ProductoExistente = NonNullable<Awaited<ReturnType<ProductoRepository['findById']>>>;

@Injectable()
export class MovimientoRepository {
  constructor(
    @InjectRepository(Movimiento) private readonly repository: Repository<Movimiento>,
    private readonly productoRepository: ProductoRepository,
    private readonly dataSource: DataSource,
  ) {}

  create(data: Partial<Movimiento>) {
    return this.repository.create(data);
  }

  save(movimiento: Movimiento) {
    return this.repository.save(movimiento);
  }

  findAll(productoId?: string) {
    return this.repository.find({
      where: productoId ? { productoId } : {},
      order: { fechaMovimiento: 'DESC' },
    });
  }

  findById(id: string) {
    return this.repository.findOneBy({ id });
  }

  remove(movimiento: Movimiento) {
    return this.repository.remove(movimiento);
  }

  findProducto(id: string) {
    return this.productoRepository.findById(id);
  }

  async createTransferencia(data: CreateTransferenciaDto, origen: ProductoExistente, destino: ProductoExistente) {
    const transferenciaId = randomUUID();
    return this.dataSource.transaction(async (manager) => {
      const repository = manager.getRepository(Movimiento);
      return repository.save([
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
    });
  }

  deleteTransferencia(transferenciaId: string) {
    return this.repository.delete({ transferenciaId });
  }
}
