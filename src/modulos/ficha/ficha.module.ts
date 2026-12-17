import { Module } from '@nestjs/common';
import { FichaController } from './infraestructura/entrada/http/ficha.controller';

@Module({
  controllers: [FichaController],
  // TODO: Vincular puertos al aprobar los contratos de persistencia y caché.
  providers: [],
})
export class FichaModule {}