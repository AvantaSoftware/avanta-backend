import { Module } from '@nestjs/common';
import { BusquedaController } from './infraestructura/entrada/http/busqueda.controller';

@Module({
  controllers: [BusquedaController],
  // TODO: Vincular el puerto al adaptador cuando exista el modelo de lectura.
  providers: [],
})
export class BusquedaModule {}