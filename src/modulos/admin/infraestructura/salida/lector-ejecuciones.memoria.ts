import type { LectorEjecuciones } from '../../aplicacion/puertos/lector-ejecuciones';

export class LectorEjecucionesMemoria implements LectorEjecuciones {
  async listar(): Promise<readonly unknown[]> {
    return [];
  }
}