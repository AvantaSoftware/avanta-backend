import type { EmisorToken } from '../../aplicacion/puertos/emisor-token';

export class EmisorTokenMemoria implements EmisorToken {
  async emitir(_claims: Readonly<Record<string, unknown>>): Promise<string> {
    return 'token-solo-pruebas';
  }
}