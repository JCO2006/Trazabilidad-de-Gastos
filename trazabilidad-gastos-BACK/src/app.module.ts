import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './datasources';
import { ProductoModule } from './producto';
import { MovimientoModule } from './movimiento';
import { CategoriaModule } from './categoria';

@Module({
  imports: [
    DatabaseModule,
    ProductoModule,
    MovimientoModule,
    CategoriaModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
