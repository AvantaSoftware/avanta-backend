import { describe, expect, it, spyOn } from 'bun:test';
import { Logger } from '@nestjs/common';
import { crearPool } from '../../src/compartido/db/drizzle.provider';

describe('pool de PostgreSQL', () => {
  it('sobrevive a la pérdida de una conexión sin registrar la contraseña', async () => {
    const registro = spyOn(Logger.prototype, 'error').mockImplementation(() => {});
    const pool = crearPool('postgresql://backend_app:clave-secreta@127.0.0.1:1/avanta_product');
    const error = Object.assign(new Error('terminating connection'), {
      code: '57P01',
      client: { password: 'clave-secreta' },
    });

    expect(() => pool.emit('error', error)).not.toThrow();
    expect(registro).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(registro.mock.calls)).not.toContain('clave-secreta');
    expect(JSON.stringify(registro.mock.calls)).toContain('57P01');

    registro.mockRestore();
    await pool.end();
  });
});
