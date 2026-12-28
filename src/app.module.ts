import { Module } from '@nestjs/common';
import { DbModule } from './compartido/db/db.module';
import { ConfigModule } from './compartido/config/config.module';
import { LoggingModule } from './compartido/logging/logging.module';
import { RedisModule } from './compartido/redis/redis.module';
import { SaludController } from './compartido/http/salud/salud.controller';
import { BusquedaModule } from './modulos/busqueda/busqueda.module';
import { AccountsModule } from './modulos/accounts/accounts.module';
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
    AccountsModule,
    SeguimientoModule,
    SolicitudesModule,
  ],
  controllers: [SaludController],
})
export class AppModule {}