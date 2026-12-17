export const EMISOR_TOKEN = Symbol('EMISOR_TOKEN');

export interface EmisorToken {
  emitir(claims: Readonly<Record<string, unknown>>): Promise<string>;
}