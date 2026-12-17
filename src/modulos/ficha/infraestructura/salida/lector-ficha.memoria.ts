import type { LectorFicha } from '../../aplicacion/puertos/lector-ficha';

export class LectorFichaMemoria implements LectorFicha {
  async leer(_id: string): Promise<unknown | null> {
    return null;
  }
}