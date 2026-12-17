import { SetMetadata } from '@nestjs/common';

export const ROLES_METADATA = Symbol('ROLES_METADATA');

export const Roles = (...roles: string[]): MethodDecorator & ClassDecorator =>
  SetMetadata(ROLES_METADATA, roles);