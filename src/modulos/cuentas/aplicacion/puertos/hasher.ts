export const HASHER = Symbol('HASHER');

export interface Hasher {
  hash(valor: string): Promise<string>;
  verificar(hash: string, valor: string): Promise<boolean>;
}