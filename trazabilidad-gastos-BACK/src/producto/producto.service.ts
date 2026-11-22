import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateProductoDto, UpdateProductoDto } from './dto';
import { ProductoRepository } from './repositories';

@Injectable()
export class ProductoService {
  constructor(private readonly repository: ProductoRepository) {}

  async create(dto: CreateProductoDto) {
    this.validateNonNegative(dto.saldoInicial, 'saldoInicial');
    this.validateNonNegative(dto.tasaRendimiento, 'tasaRendimiento');
    return this.repository.save(this.repository.create({ ...dto, moneda: dto.moneda.toUpperCase() }));
  }

  findAll() {
    return this.repository.findAll();
  }

  async findOne(id: string) {
    const producto = await this.repository.findById(id);
    if (!producto) throw new NotFoundException(`No existe el producto ${id}`);
    return producto;
  }

  async update(id: string, dto: UpdateProductoDto) {
    const producto = await this.findOne(id);
    if (dto.saldoInicial !== undefined) this.validateNonNegative(dto.saldoInicial, 'saldoInicial');
    if (dto.tasaRendimiento !== undefined) this.validateNonNegative(dto.tasaRendimiento, 'tasaRendimiento');
    Object.assign(producto, dto);
    if (dto.moneda) producto.moneda = dto.moneda.toUpperCase();
    return this.repository.save(producto);
  }

  async remove(id: string) {
    const producto = await this.findOne(id);
    const movimientoCount = await this.repository.countMovimientos(id);
    if (movimientoCount > 0) {
      throw new ConflictException('No se puede eliminar un producto que tiene movimientos asociados');
    }
    await this.repository.remove(producto);
    return { id, eliminado: true };
  }

  private validateNonNegative(value: string, field: string) {
    if (Number(value) < 0) throw new BadRequestException(`${field} no puede ser negativo`);
  }
}
