import type { RepositorioSolicitud } from '../../aplicacion/puertos/repositorio-solicitud';

export class RepositorioSolicitudMemoria implements RepositorioSolicitud {
  private readonly solicitudes = new Map<string, unknown>();

  async obtener(clave: string): Promise<unknown | null> {
    return this.solicitudes.get(clave) ?? null;
  }

  async guardar(clave: string, solicitud: unknown): Promise<void> {
    this.solicitudes.set(clave, solicitud);
  }
}