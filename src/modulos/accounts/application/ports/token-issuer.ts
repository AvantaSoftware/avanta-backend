import type { AccountRole } from '../../domain/account-role';

export const TOKEN_ISSUER = Symbol('TOKEN_ISSUER');

export interface TokenIssuer {
  issue(accountId: string, role: AccountRole): Promise<string>;
}
