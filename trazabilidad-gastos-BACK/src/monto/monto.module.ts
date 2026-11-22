import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductoModule } from '../producto';
import { MontoController } from './monto.controller';
import { MontoService } from './monto.service';
import { MontoMensual, MontoRepository } from './repositories';

@Module({
  imports: [TypeOrmModule.forFeature([MontoMensual]), ProductoModule],
  controllers: [MontoController],
  providers: [MontoService, MontoRepository],
  exports: [MontoRepository, MontoService],
})
export class MontoModule {}
