import { Inject, Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DRIZZLE_DB } from '../../../../compartido/db/drizzle.provider';
import * as schema from '../../../../compartido/db/schema';
import type { Account, NewAccount } from '../../domain/account';
import { AccountEmailAlreadyExistsError } from '../../application/errors/account-email-already-exists.error';
import type { AccountRepository } from '../../application/ports/account-repository';
import { accountTable } from './account.schema';

@Injectable()
export class DrizzleAccountRepository implements AccountRepository {
  constructor(
    @Inject(DRIZZLE_DB)
    private readonly database: NodePgDatabase<typeof schema>,
  ) {}

  async findByEmail(email: string): Promise<Account | null> {
    const [account] = await this.database
      .select()
      .from(accountTable)
      .where(eq(accountTable.email, email))
      .limit(1);

    return account ?? null;
  }

  async create(account: NewAccount): Promise<Account> {
    try {
      const [createdAccount] = await this.database
        .insert(accountTable)
        .values(account)
        .returning();

      if (!createdAccount) {
        throw new Error('The account insert did not return a created account.');
      }

      return createdAccount;
    } catch (error) {
      if (isEmailUniqueViolation(error)) {
        throw new AccountEmailAlreadyExistsError();
      }

      throw error;
    }
  }
}

function isEmailUniqueViolation(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === '23505' &&
    'constraint' in error &&
    error.constraint === 'account_email_unique'
  );
}
