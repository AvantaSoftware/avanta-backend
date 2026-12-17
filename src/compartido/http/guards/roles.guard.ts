import { Injectable, type CanActivate, type ExecutionContext } from '@nestjs/common';

@Injectable()
export class RolesGuard implements CanActivate {
  canActivate(_context: ExecutionContext): boolean {
    throw new Error('TODO: Definir roles y reglas antes de habilitar el guard.');
  }
}