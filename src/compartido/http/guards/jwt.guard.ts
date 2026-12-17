import { Injectable, type CanActivate, type ExecutionContext } from '@nestjs/common';

@Injectable()
export class JwtGuard implements CanActivate {
  canActivate(_context: ExecutionContext): boolean {
    throw new Error('TODO: Definir claims y transporte JWT antes de habilitar el guard.');
  }
}