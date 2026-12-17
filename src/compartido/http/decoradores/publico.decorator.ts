import { SetMetadata } from '@nestjs/common';

export const PUBLICO_METADATA = Symbol('PUBLICO_METADATA');

export const Publico = (): MethodDecorator & ClassDecorator =>
  SetMetadata(PUBLICO_METADATA, true);