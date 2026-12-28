import { describe, expect, it } from 'bun:test';
import { ESLint } from 'eslint';

const eslint = new ESLint();

async function errores(codigo: string, ruta: string): Promise<number> {
  const [resultado] = await eslint.lintText(`${codigo}\n`, { filePath: ruta });
  return resultado?.errorCount ?? 0;
}

const DOMINIO = 'src/modulos/ficha/dominio/ejemplo.ts';
const DOMINIO_EN = 'src/modulos/accounts/domain/ejemplo.ts';
const APLICACION = 'src/modulos/ficha/aplicacion/ejemplo.ts';

describe('frontera hexagonal', () => {
  it.each([
    [DOMINIO, "export { x } from 'drizzle-orm';"],
    [DOMINIO_EN, "export { x } from '@nestjs/common';"],
    [APLICACION, "export { x } from 'ioredis';"],
    [APLICACION, "export { x } from 'avanta-contracts';"],
    [APLICACION, "export { x } from '../infraestructura/salida/ficha.redis';"],
    [DOMINIO, "export { x } from '../infraestructura/salida/ficha.redis';"],
    [DOMINIO_EN, "export { x } from '../infrastructure/persistence/account.schema';"],
    [DOMINIO, "export { x } from '../aplicacion/puertos/cache-ficha';"],
    [DOMINIO_EN, "export { x } from '../application/ports/account-repository';"],
  ])('rechaza en %s: %s', async (ruta, codigo) => {
    expect(await errores(codigo, ruta)).toBeGreaterThan(0);
  });

  it('permite que el dominio importe dominio', async () => {
    expect(await errores("export { x } from './otro';", DOMINIO)).toBe(0);
  });
});
