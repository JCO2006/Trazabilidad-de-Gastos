import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './datasources';
import { ProductoModule } from './producto';
import { MovimientoModule } from './movimiento';
import { CategoriaModule } from './categoria';
import { MontoModule } from './monto';

@Module({
  imports: [
    DatabaseModule,
    ProductoModule,
    MovimientoModule,
    CategoriaModule,
    MontoModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
