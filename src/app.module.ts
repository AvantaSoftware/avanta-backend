import { Module } from '@nestjs/common';
import { DbModule } from './compartido/db/db.module';
import { ConfigModule } from './compartido/config/config.module';
import { LoggingModule } from './compartido/logging/logging.module';
import { RedisModule } from './compartido/redis/redis.module';
import { AdminModule } from './modulos/admin/admin.module';
import { BusquedaModule } from './modulos/busqueda/busqueda.module';
import { CuentasModule } from './modulos/cuentas/cuentas.module';
import { FichaModule } from './modulos/ficha/ficha.module';
import { SeguimientoModule } from './modulos/seguimiento/seguimiento.module';
import { SolicitudesModule } from './modulos/solicitudes/solicitudes.module';

@Module({
  imports: [
    ConfigModule,
    LoggingModule,
    DbModule,
    RedisModule,
    FichaModule,
    BusquedaModule,
    CuentasModule,
    SeguimientoModule,
    SolicitudesModule,
    AdminModule,
  ],
})
export class AppModule {}