export const REPOSITORIO_SEGUIMIENTO = Symbol('REPOSITORIO_SEGUIMIENTO');

export interface RepositorioSeguimiento {
  agregar(clave: string, seguimiento: unknown): Promise<void>;
  eliminar(clave: string): Promise<void>;
  listar(): Promise<readonly unknown[]>;
}