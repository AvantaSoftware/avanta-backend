import { Module } from '@nestjs/common';
import { SolicitudesController } from './infraestructura/entrada/http/solicitudes.controller';

@Module({
  controllers: [SolicitudesController],
  // TODO: Vincular persistencia tras aprobar el esquema compartido.
  providers: [],
})
export class SolicitudesModule {}