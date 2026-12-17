import type { ThrottlerModuleOptions } from '@nestjs/throttler';

export function createThrottlerConfig(
  limit: number,
  ttl: number,
): ThrottlerModuleOptions {
  return [{ name: 'default', limit, ttl }];
}