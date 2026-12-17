import type { BuscadorContratos } from '../../aplicacion/puertos/buscador-contratos';

export class BuscadorContratosMemoria implements BuscadorContratos {
  async buscar(_criterios: unknown): Promise<readonly unknown[]> {
    return [];
  }
}