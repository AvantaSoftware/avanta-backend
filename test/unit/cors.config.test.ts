import { describe, expect, it } from 'bun:test';
import { parseCorsOrigins } from '../../src/compartido/http/seguridad/cors.config';

describe('parseCorsOrigins', () => {
  it('solo devuelve origenes explicitos y elimina espacios', () => {
    expect(parseCorsOrigins('https://avanta.example, http://localhost:3000')).toEqual([
      'https://avanta.example',
      'http://localhost:3000',
    ]);
  });

  it('no habilita origenes cuando la configuracion esta vacia', () => {
    expect(parseCorsOrigins('')).toEqual([]);
  });
});