export const REPOSITORIO_USUARIO = Symbol('REPOSITORIO_USUARIO');

export interface RepositorioUsuario {
  obtener(clave: string): Promise<unknown | null>;
  guardar(clave: string, usuario: unknown): Promise<void>;
}