export const REPOSITORIO_SOLICITUD = Symbol('REPOSITORIO_SOLICITUD');

export interface RepositorioSolicitud {
  obtener(clave: string): Promise<unknown | null>;
  guardar(clave: string, solicitud: unknown): Promise<void>;
}