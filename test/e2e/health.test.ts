import 'reflect-metadata';
import { afterEach, describe, expect, it } from 'bun:test';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { DRIZZLE_DB } from '../../src/compartido/db/drizzle.provider';
import { REDIS_CLIENT } from '../../src/compartido/redis/redis.provider';
import { SaludController } from '../../src/compartido/http/salud/salud.controller';

const responde = async () => undefined;
const falla = async () => {
  throw new Error('password authentication failed for user secreto');
};
const nuncaResponde = () => new Promise<never>(() => {});

let app: INestApplication | undefined;

async function consultar(database: unknown, redis: unknown) {
  const modulo = await Test.createTestingModule({
    controllers: [SaludController],
    providers: [
      { provide: DRIZZLE_DB, useValue: database },
      { provide: REDIS_CLIENT, useValue: redis },
    ],
  }).compile();
  app = modulo.createNestApplication({ logger: false });
  await app.listen(0, '127.0.0.1');
  const respuesta = await fetch(`${await app.getUrl()}/health`);
  return { codigo: respuesta.status, texto: await respuesta.text() };
}

describe('GET /health', () => {
  afterEach(async () => {
    await app?.close();
    app = undefined;
  });

  it('responde 200 cuando la base y Redis responden', async () => {
    const { codigo, texto } = await consultar({ execute: responde }, { ping: responde });

    expect(codigo).toBe(200);
    expect(JSON.parse(texto)).toEqual({ estado: 'ok', base: 'ok', redis: 'ok' });
  });

  it('responde 503 sin detalles internos cuando la base falla', async () => {
    const { codigo, texto } = await consultar({ execute: falla }, { ping: responde });

    expect(codigo).toBe(503);
    expect(JSON.parse(texto)).toEqual({ estado: 'caido', base: 'caido', redis: 'ok' });
  });

  it('sigue en 200 pero degradado cuando Redis falla, porque es solo caché', async () => {
    const { codigo, texto } = await consultar({ execute: responde }, { ping: falla });

    expect(codigo).toBe(200);
    expect(JSON.parse(texto)).toEqual({ estado: 'degradado', base: 'ok', redis: 'caido' });
  });

  it('no se queda colgado cuando la base no responde', async () => {
    const { codigo } = await consultar({ execute: nuncaResponde }, null);

    expect(codigo).toBe(503);
  });
});
