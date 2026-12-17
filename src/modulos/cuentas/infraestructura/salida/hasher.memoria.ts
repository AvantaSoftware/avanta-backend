import type { Hasher } from '../../aplicacion/puertos/hasher';

export class HasherMemoria implements Hasher {
  async hash(valor: string): Promise<string> {
    return `solo-pruebas:${valor}`;
  }

  async verificar(hash: string, valor: string): Promise<boolean> {
    return hash === `solo-pruebas:${valor}`;
  }
}