export const LECTOR_FICHA = Symbol('LECTOR_FICHA');

export interface LectorFicha {
  leer(id: string): Promise<unknown | null>;
}