import { BadRequestException, Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { ProductoRepository } from '@producto/repositories';
import { QueryGastosCategoriaDto, QueryMontoDto } from './dto';
import { MontoRepository } from './repositories';
import type { MontoMensual, MontoTotalProducto } from './repositories';

const UNIDADES_POR_MONEDA = 10_000n;

@Injectable()
export class MontoService implements OnModuleInit {
  constructor(
    private readonly montoRepository: MontoRepository,
    private readonly productoRepository: ProductoRepository,
  ) {}

  async onModuleInit() {
    await this.montoRepository.backfillIfEmpty();
  }

  async findMonthly(query: QueryMontoDto) {
    this.validatePeriod(query.desde, query.hasta);
    return this.montoRepository.findBetween(query.desde, query.hasta, query.productoId);
  }

  async gastosPorCategoria(query: QueryGastosCategoriaDto) {
    if (query.desde.slice(0, 10) > query.hasta.slice(0, 10)) {
      throw new BadRequestException('La fecha desde no puede ser posterior a la fecha hasta');
    }
    const producto = await this.productoRepository.findById(query.productoId);
    if (!producto) throw new NotFoundException(`No existe el producto ${query.productoId}`);
    return this.montoRepository.sumGastosPorCategoria(query.productoId, query.desde, query.hasta);
  }

  async dashboard(query: QueryMontoDto) {
    this.validatePeriod(query.desde, query.hasta);
    const [productos, totalesAcumulados, montosPeriodo] = await Promise.all([
      this.productoRepository.findAll(),
      this.montoRepository.sumAllByProducto(),
      this.montoRepository.findBetween(query.desde, query.hasta, query.productoId),
    ]);

    const acumuladosPorProducto = new Map(totalesAcumulados.map((monto) => [monto.productoId, monto]));
    const periodoPorProducto = this.sumByProducto(montosPeriodo);
    const productosFiltrados = query.productoId
      ? productos.filter((producto) => producto.id === query.productoId)
      : productos;

    const productosResumen = productosFiltrados.map((producto) => {
      const acumulado = acumuladosPorProducto.get(producto.id);
      const periodo = periodoPorProducto.get(producto.id);
      const saldoActual = this.add(producto.saldoInicial, this.neto(acumulado));

      return {
        id: producto.id,
        nombre: producto.nombre,
        descripcion: producto.descripcion,
        moneda: producto.moneda,
        saldoActual,
        ingresosPeriodo: periodo?.ingresos ?? '0.0000',
        gastosPeriodo: periodo?.gastos ?? '0.0000',
      };
    });

    const porMoneda = new Map<string, { saldoActual: bigint; ingresosPeriodo: bigint; gastosPeriodo: bigint }>();
    for (const producto of productosResumen) {
      const actual = porMoneda.get(producto.moneda) ?? {
        saldoActual: 0n,
        ingresosPeriodo: 0n,
        gastosPeriodo: 0n,
      };
      actual.saldoActual += this.toUnits(producto.saldoActual);
      actual.ingresosPeriodo += this.toUnits(producto.ingresosPeriodo);
      actual.gastosPeriodo += this.toUnits(producto.gastosPeriodo);
      porMoneda.set(producto.moneda, actual);
    }

    return {
      desde: query.desde ?? null,
      hasta: query.hasta ?? null,
      porMoneda: Array.from(porMoneda, ([moneda, totales]) => ({
        moneda,
        saldoActual: this.fromUnits(totales.saldoActual),
        ingresosPeriodo: this.fromUnits(totales.ingresosPeriodo),
        gastosPeriodo: this.fromUnits(totales.gastosPeriodo),
      })),
      productos: productosResumen,
    };
  }

  private validatePeriod(desde?: string, hasta?: string) {
    if (desde && hasta && desde > hasta) {
      throw new BadRequestException('El mes desde no puede ser posterior al mes hasta');
    }
  }

  private sumByProducto(rows: MontoMensual[]) {
    const totals = new Map<string, MontoTotalProducto>();
    for (const row of rows) {
      const current = totals.get(row.productoId) ?? {
        productoId: row.productoId,
        ingresos: '0',
        gastos: '0',
        transferenciasEntrada: '0',
        transferenciasSalida: '0',
      };
      current.ingresos = this.add(current.ingresos, row.ingresos);
      current.gastos = this.add(current.gastos, row.gastos);
      current.transferenciasEntrada = this.add(current.transferenciasEntrada, row.transferenciasEntrada);
      current.transferenciasSalida = this.add(current.transferenciasSalida, row.transferenciasSalida);
      totals.set(row.productoId, current);
    }
    return totals;
  }

  private neto(monto?: MontoTotalProducto) {
    if (!monto) return '0';
    return this.add(
      this.add(monto.ingresos, monto.transferenciasEntrada),
      `-${this.add(monto.gastos, monto.transferenciasSalida)}`,
    );
  }

  private add(left: string, right: string) {
    return this.fromUnits(this.toUnits(left) + this.toUnits(right));
  }

  private toUnits(value: string) {
    const negative = value.startsWith('-');
    const [integer = '0', decimals = ''] = (negative ? value.slice(1) : value).split('.');
    const units = BigInt(integer || '0') * UNIDADES_POR_MONEDA + BigInt(decimals.padEnd(4, '0').slice(0, 4) || '0');
    return negative ? -units : units;
  }

  private fromUnits(value: bigint) {
    const negative = value < 0n;
    const absolute = negative ? -value : value;
    const integer = absolute / UNIDADES_POR_MONEDA;
    const decimals = (absolute % UNIDADES_POR_MONEDA).toString().padStart(4, '0');
    return `${negative ? '-' : ''}${integer}.${decimals}`;
  }
}
