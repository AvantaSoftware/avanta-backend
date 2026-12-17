export const BUSCADOR_CONTRATOS = Symbol('BUSCADOR_CONTRATOS');

export interface BuscadorContratos {
  buscar(criterios: unknown): Promise<readonly unknown[]>;
}