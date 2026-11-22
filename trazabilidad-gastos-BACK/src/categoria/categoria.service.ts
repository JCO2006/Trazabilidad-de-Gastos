import { ConflictException, Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { CreateCategoriaDto, UpdateCategoriaDto } from './dto';
import { Categoria, CategoriaRepository } from './repositories';

@Injectable()
export class CategoriaService implements OnModuleInit {
  private cache: Categoria[] = [];

  constructor(private readonly repository: CategoriaRepository) {}

  async onModuleInit() {
    await this.refreshCache();
  }

  private async refreshCache() {
    this.cache = await this.repository.findActive();
  }

  findAll() {
    return this.cache;
  }

  findCached(id: string) {
    return this.cache.find((categoria) => categoria.id === id);
  }

  async findOne(id: string) {
    const categoria = await this.repository.findById(id);
    if (!categoria) throw new NotFoundException(`No existe la categoría ${id}`);
    return categoria;
  }

  async create(dto: CreateCategoriaDto) {
    const exists = await this.repository.findByName(dto.nombre.trim());
    if (exists) throw new ConflictException('Ya existe una categoría con ese nombre');
    const categoria = await this.repository.save(this.repository.create(dto.nombre.trim()));
    await this.refreshCache();
    return categoria;
  }

  async update(id: string, dto: UpdateCategoriaDto) {
    const categoria = await this.findOne(id);
    if (dto.nombre) {
      const name = dto.nombre.trim();
      const exists = await this.repository.findByName(name);
      if (exists && exists.id !== id) throw new ConflictException('Ya existe una categoría con ese nombre');
      categoria.nombre = name;
    }
    if (dto.activa !== undefined) categoria.activa = dto.activa;
    const saved = await this.repository.save(categoria);
    await this.refreshCache();
    return saved;
  }

  async remove(id: string) {
    return this.update(id, { activa: false });
  }
}
