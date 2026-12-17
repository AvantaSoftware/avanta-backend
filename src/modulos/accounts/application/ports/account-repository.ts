import type { Account, NewAccount } from '../../domain/account';

export const ACCOUNT_REPOSITORY = Symbol('ACCOUNT_REPOSITORY');

export interface AccountRepository {
  findByEmail(email: string): Promise<Account | null>;
  create(account: NewAccount): Promise<Account>;
}
