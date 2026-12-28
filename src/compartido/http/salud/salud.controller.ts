import { Controller, Get, HttpStatus, Inject, Res } from '@nestjs/common';
import { sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import type { Response } from 'express';
import type Redis from 'ioredis';
import { DRIZZLE_DB } from '../../db/drizzle.provider';
import { REDIS_CLIENT } from '../../redis/redis.provider';

const LIMITE_MS = 2000;

type Estado = 'ok' | 'caido';

async function comprobar(operacion: () => Promise<unknown>): Promise<Estado> {
  let temporizador: ReturnType<typeof setTimeout> | undefined;
  const limite = new Promise<never>((_resolver, rechazar) => {
    temporizador = setTimeout(() => rechazar(new Error('timeout')), LIMITE_MS);
  });

  try {
    await Promise.race([operacion(), limite]);
    return 'ok';
  } catch {
    return 'caido';
  } finally {
    clearTimeout(temporizador);
  }
}

@Controller('health')
export class SaludController {
  constructor(
    @Inject(DRIZZLE_DB) private readonly database: NodePgDatabase,
    @Inject(REDIS_CLIENT) private readonly redis: Redis | null,
  ) {}

  @Get()
  async consultar(@Res({ passthrough: true }) respuesta: Response) {
    const [base, redis] = await Promise.all([
      comprobar(async () => this.database.execute(sql`select 1`)),
      this.redis
        ? comprobar(async () => this.redis?.ping())
        : Promise.resolve('no_configurado' as const),
    ]);

    if (base === 'caido') {
      respuesta.status(HttpStatus.SERVICE_UNAVAILABLE);
      return { estado: 'caido', base, redis };
    }

    return { estado: redis === 'caido' ? 'degradado' : 'ok', base, redis };
  }
}
