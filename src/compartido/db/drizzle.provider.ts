import {
  Inject,
  Injectable,
  Logger,
  type OnApplicationShutdown,
  type Provider,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';

export const DRIZZLE_DB = Symbol('DRIZZLE_DB');
const PG_POOL = Symbol('PG_POOL');

export function crearPool(connectionString: string): Pool {
  const pool = new Pool({ connectionString });
  const logger = new Logger('PostgreSQL');

  // Sin este oyente, un reinicio de la base tumba el proceso y el volcado incluye la contraseña.
  pool.on('error', (error: Error & { code?: string }) => {
    logger.error(`Conexión perdida (${error.code ?? 'sin código'}): ${error.message}`);
  });

  return pool;
}

const pgPoolProvider: Provider = {
  provide: PG_POOL,
  inject: [ConfigService],
  useFactory: (config: ConfigService): Pool => crearPool(config.getOrThrow<string>('DATABASE_URL')),
};

export const drizzleProvider: Provider = {
  provide: DRIZZLE_DB,
  inject: [PG_POOL],
  useFactory: (pool: Pool) => drizzle(pool, { schema }),
};

@Injectable()
export class PoolShutdown implements OnApplicationShutdown {
  constructor(@Inject(PG_POOL) private readonly pool: Pool) {}

  async onApplicationShutdown(): Promise<void> {
    await this.pool.end();
  }
}

export const databaseProviders: Provider[] = [pgPoolProvider, drizzleProvider, PoolShutdown];
