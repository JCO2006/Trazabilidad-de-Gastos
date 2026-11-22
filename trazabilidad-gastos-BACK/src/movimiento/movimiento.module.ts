import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CategoriaModule } from '../categoria';
import { ProductoModule } from '../producto';
import { MontoModule } from '../monto';
import { Movimiento, MovimientoRepository } from './repositories';
import { MovimientoService } from './movimiento.service';
import { MovimientoController } from './movimiento.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Movimiento]), CategoriaModule, ProductoModule, MontoModule],
  controllers: [MovimientoController],
  providers: [MovimientoService, MovimientoRepository],
})
export class MovimientoModule {}
