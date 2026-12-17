import { createParamDecorator } from '@nestjs/common';

export const UsuarioActual = createParamDecorator(() => {
  throw new Error('TODO: Definir el principal autenticado y su transporte.');
});