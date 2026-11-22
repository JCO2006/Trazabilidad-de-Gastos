import { Controller, Get, Post, Body, Patch, Param, Delete, ParseUUIDPipe, Query } from '@nestjs/common';
import { MovimientoService } from './movimiento.service';
import { CreateMovimientoDto, CreateTransferenciaDto, QueryMovimientoDto, UpdateMovimientoDto } from './dto';

@Controller('movimiento')
export class MovimientoController {
  constructor(private readonly movimientoService: MovimientoService) {}

  @Post()
  create(@Body() createMovimientoDto: CreateMovimientoDto) {
    return this.movimientoService.create(createMovimientoDto);
  }

  @Post('transferencias')
  transfer(@Body() dto: CreateTransferenciaDto) {
    return this.movimientoService.transfer(dto);
  }

  @Delete('transferencias/:id')
  removeTransferencia(@Param('id', ParseUUIDPipe) id: string) {
    return this.movimientoService.removeTransferencia(id);
  }

  @Get()
  findAll(@Query() query: QueryMovimientoDto) {
    return this.movimientoService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.movimientoService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() updateMovimientoDto: UpdateMovimientoDto) {
    return this.movimientoService.update(id, updateMovimientoDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.movimientoService.remove(id);
  }
}
