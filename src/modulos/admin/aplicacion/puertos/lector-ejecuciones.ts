export const LECTOR_EJECUCIONES = Symbol('LECTOR_EJECUCIONES');

export interface LectorEjecuciones {
  listar(): Promise<readonly unknown[]>;
}