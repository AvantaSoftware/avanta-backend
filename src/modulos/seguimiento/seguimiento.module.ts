import { Module } from '@nestjs/common';
import { SeguimientoController } from './infraestructura/entrada/http/seguimiento.controller';

@Module({
  controllers: [SeguimientoController],
  // TODO: Vincular el adaptador al definir la autorización por propiedad.
  providers: [],
})
export class SeguimientoModule {}