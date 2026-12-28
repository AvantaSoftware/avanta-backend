import 'reflect-metadata';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'bun:test';
import { generarContrato } from '../../scripts/exportar-openapi';

describe('producto-v1.yaml', () => {
  it('describe las rutas y el cuerpo validado del registro', async () => {
    const contrato = Bun.YAML.parse(await generarContrato()) as {
      paths: Record<string, unknown>;
      components: { schemas: Record<string, { properties: Record<string, unknown> }> };
    };

    expect(Object.keys(contrato.paths).sort()).toEqual(['/accounts', '/health']);
    expect(Object.keys(contrato.components.schemas.RegisterAccountDto!.properties).sort()).toEqual([
      'email',
      'name',
      'password',
    ]);
  });

  it('coincide con el archivo versionado', async () => {
    const versionado = readFileSync('contracts/producto-v1.yaml', 'utf8').replaceAll('\r\n', '\n');

    expect(await generarContrato()).toBe(versionado);
  });
});
