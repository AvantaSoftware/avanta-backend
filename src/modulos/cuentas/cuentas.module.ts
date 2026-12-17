import { Module } from '@nestjs/common';
import { CuentasController } from './infraestructura/entrada/http/cuentas.controller';

@Module({
  controllers: [CuentasController],
  // TODO: No registrar adaptadores hasta aprobar autenticación y persistencia.
  providers: [],
})
export class CuentasModule {}