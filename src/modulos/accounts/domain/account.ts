import type { AccountRole } from './account-role';

export interface Account {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: AccountRole;
  createdAt: Date;
}

export type NewAccount = Omit<Account, 'id' | 'createdAt'>;
export type PublicAccount = Omit<Account, 'passwordHash'>;
