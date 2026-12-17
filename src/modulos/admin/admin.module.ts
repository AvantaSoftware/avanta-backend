import { Module } from '@nestjs/common';
import { AdminController } from './infraestructura/entrada/http/admin.controller';

@Module({
  controllers: [AdminController],
  // TODO: Vincular el lector de solo lectura tras aprobar el esquema del pipeline.
  providers: [],
})
export class AdminModule {}