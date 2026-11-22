import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Producto } from './entities';

@Injectable()
export class ProductoRepository {
  constructor(
    @InjectRepository(Producto) private readonly repository: Repository<Producto>,
    private readonly dataSource: DataSource,
  ) {}

  create(data: Partial<Producto>) {
    return this.repository.create(data);
  }

  save(producto: Producto) {
    return this.repository.save(producto);
  }

  findAll() {
    return this.repository.find({ order: { nombre: 'ASC' } });
  }

  findById(id: string) {
    return this.repository.findOneBy({ id });
  }

  countMovimientos(productoId: string) {
    return this.dataSource
      .query('SELECT COUNT(*)::int AS count FROM movimientos WHERE producto_id = $1', [productoId])
      .then(([row]: [{ count: number }]) => row.count);
  }

  remove(producto: Producto) {
    return this.repository.remove(producto);
  }
}
