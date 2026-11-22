import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Categoria } from './entities';

@Injectable()
export class CategoriaRepository {
  constructor(@InjectRepository(Categoria) private readonly repository: Repository<Categoria>) {}

  findActive() {
    return this.repository.find({ where: { activa: true }, order: { nombre: 'ASC' } });
  }

  findById(id: string) {
    return this.repository.findOneBy({ id });
  }

  findByName(nombre: string) {
    return this.repository.findOneBy({ nombre });
  }

  save(categoria: Categoria) {
    return this.repository.save(categoria);
  }

  create(nombre: string) {
    return this.repository.create({ nombre });
  }
}
