export const CACHE_FICHA = Symbol('CACHE_FICHA');

export interface CacheFicha {
  leer(clave: string): Promise<unknown | null>;
  guardar(clave: string, valor: unknown): Promise<void>;
}