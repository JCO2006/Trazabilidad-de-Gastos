import { Controller, Get, Query } from '@nestjs/common';
import { QueryGastosCategoriaDto, QueryMontoDto } from './dto';
import { MontoService } from './monto.service';

@Controller('monto')
export class MontoController {
  constructor(private readonly montoService: MontoService) {}

  @Get('resumen')
  dashboard(@Query() query: QueryMontoDto) {
    return this.montoService.dashboard(query);
  }

  @Get('meses')
  findMonthly(@Query() query: QueryMontoDto) {
    return this.montoService.findMonthly(query);
  }

  @Get('gastos-por-categoria')
  gastosPorCategoria(@Query() query: QueryGastosCategoriaDto) {
    return this.montoService.gastosPorCategoria(query);
  }
}
