import type { RepositorioSeguimiento } from '../../aplicacion/puertos/repositorio-seguimiento';

export class RepositorioSeguimientoMemoria implements RepositorioSeguimiento {
  private readonly seguimientos = new Map<string, unknown>();

  async agregar(clave: string, seguimiento: unknown): Promise<void> {
    this.seguimientos.set(clave, seguimiento);
  }

  async eliminar(clave: string): Promise<void> {
    this.seguimientos.delete(clave);
  }

  async listar(): Promise<readonly unknown[]> {
    return [...this.seguimientos.values()];
  }
}