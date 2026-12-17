import type { CacheFicha } from '../../aplicacion/puertos/cache-ficha';

export class CacheFichaMemoria implements CacheFicha {
  private readonly valores = new Map<string, unknown>();

  async leer(clave: string): Promise<unknown | null> {
    return this.valores.get(clave) ?? null;
  }

  async guardar(clave: string, valor: unknown): Promise<void> {
    this.valores.set(clave, valor);
  }
}