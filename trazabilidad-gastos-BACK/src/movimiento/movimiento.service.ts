import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CategoriaService } from '../categoria';
import { CreateMovimientoDto, CreateTransferenciaDto, QueryMovimientoDto, UpdateMovimientoDto } from './dto';
import { TipoMovimiento, MovimientoRepository } from './repositories';

@Injectable()
export class MovimientoService {
  constructor(
    private readonly repository: MovimientoRepository,
    private readonly categoriaService: CategoriaService,
  ) {}

  async create(dto: CreateMovimientoDto) {
    if (dto.tipo === TipoMovimiento.TRANSFERENCIA_ENTRADA || dto.tipo === TipoMovimiento.TRANSFERENCIA_SALIDA) {
      throw new BadRequestException('Crea las transferencias mediante /movimiento/transferencias');
    }
    this.validateAmount(dto.monto);
    await this.assertProductExists(dto.productoId);
    if (dto.categoriaId && !this.categoriaService.findCached(dto.categoriaId)) {
      throw new NotFoundException('La categoría no existe o está inactiva');
    }
    const movimiento = this.repository.create({
      ...dto,
      descripcion: dto.descripcion ?? null,
      categoriaId: dto.categoriaId ?? null,
      transferenciaId: null,
    });
    return this.repository.save(movimiento);
  }

  findAll(query: QueryMovimientoDto) {
    if (query.desde && query.hasta && query.desde.slice(0, 10) > query.hasta.slice(0, 10)) {
      throw new BadRequestException('La fecha desde no puede ser posterior a la fecha hasta');
    }
    return this.repository.findAll(query);
  }

  async findOne(id: string) {
    const movimiento = await this.repository.findById(id);
    if (!movimiento) throw new NotFoundException(`No existe el movimiento ${id}`);
    return movimiento;
  }

  async update(id: string, dto: UpdateMovimientoDto) {
    const movimiento = await this.findOne(id);
    if (movimiento.transferenciaId) throw new BadRequestException('Edita una transferencia completa, no sus movimientos por separado');
    if (dto.tipo && [TipoMovimiento.TRANSFERENCIA_ENTRADA, TipoMovimiento.TRANSFERENCIA_SALIDA].includes(dto.tipo)) {
      throw new BadRequestException('Usa /movimiento/transferencias para registrar transferencias');
    }
    if (dto.monto !== undefined) this.validateAmount(dto.monto);
    if (dto.productoId) await this.assertProductExists(dto.productoId);
    if (dto.categoriaId && !this.categoriaService.findCached(dto.categoriaId)) {
      throw new NotFoundException('La categoría no existe o está inactiva');
    }
    Object.assign(movimiento, dto);
    return this.repository.save(movimiento);
  }

  async remove(id: string) {
    const movimiento = await this.findOne(id);
    if (movimiento.transferenciaId) throw new BadRequestException('Elimina la transferencia completa mediante su endpoint de transferencias');
    await this.repository.remove(movimiento);
    return { id, eliminado: true };
  }

  async transfer(dto: CreateTransferenciaDto) {
    this.validateAmount(dto.monto);
    if (dto.productoOrigenId === dto.productoDestinoId) {
      throw new BadRequestException('El producto origen y destino deben ser distintos');
    }
    const [origen, destino] = await Promise.all([
      this.assertProductExists(dto.productoOrigenId),
      this.assertProductExists(dto.productoDestinoId),
    ]);
    if (origen.moneda !== destino.moneda) {
      throw new BadRequestException('Los productos deben usar la misma moneda para transferir');
    }

    return this.repository.createTransferencia(dto, origen, destino);
  }

  async removeTransferencia(transferenciaId: string) {
    const result = await this.repository.deleteTransferencia(transferenciaId);
    if (!result.affected) throw new NotFoundException(`No existe la transferencia ${transferenciaId}`);
    return { transferenciaId, eliminada: true };
  }

  private async assertProductExists(id: string) {
    const product = await this.repository.findProducto(id);
    if (!product) throw new NotFoundException(`No existe el producto ${id}`);
    return product;
  }

  private validateAmount(value: string) {
    const amount = Number(value);
    if (!Number.isFinite(amount) || amount <= 0) throw new BadRequestException('El monto debe ser mayor que cero');
  }
}
