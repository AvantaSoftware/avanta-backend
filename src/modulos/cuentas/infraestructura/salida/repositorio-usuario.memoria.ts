import type { RepositorioUsuario } from '../../aplicacion/puertos/repositorio-usuario';

export class RepositorioUsuarioMemoria implements RepositorioUsuario {
  private readonly usuarios = new Map<string, unknown>();

  async obtener(clave: string): Promise<unknown | null> {
    return this.usuarios.get(clave) ?? null;
  }

  async guardar(clave: string, usuario: unknown): Promise<void> {
    this.usuarios.set(clave, usuario);
  }
}