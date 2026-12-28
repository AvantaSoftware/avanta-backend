import { Inject, Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DRIZZLE_DB } from '../../../../compartido/db/drizzle.provider';
import type * as schema from '../../../../compartido/db/schema';
import type { Account, NewAccount } from '../../domain/account';
import { AccountRole } from '../../domain/account-role';
import { AccountEmailAlreadyExistsError } from '../../application/errors/account-email-already-exists.error';
import type { AccountRepository } from '../../application/ports/account-repository';
import { productRoleTable, productUserTable } from './product-account.schema';

const productRoleCodes = {
  [AccountRole.ADMIN]: 'admin',
  [AccountRole.CLIENT]: 'suscriptor',
  [AccountRole.SUPERVISOR]: 'analista',
} satisfies Record<AccountRole, string>;

const accountRolesByCode = new Map<string, AccountRole>(
  Object.values(AccountRole).map((role) => [productRoleCodes[role], role] as const),
);

const accountColumns = {
  id: productUserTable.id,
  name: productUserTable.name,
  email: productUserTable.email,
  passwordHash: productUserTable.passwordHash,
  createdAt: productUserTable.createdAt,
};

@Injectable()
export class DrizzleAccountRepository implements AccountRepository {
  constructor(
    @Inject(DRIZZLE_DB)
    private readonly database: NodePgDatabase<typeof schema>,
  ) {}

  async findByEmail(email: string): Promise<Account | null> {
    const [account] = await this.database
      .select({ ...accountColumns, roleCode: productRoleTable.code })
      .from(productUserTable)
      .innerJoin(productRoleTable, eq(productUserTable.roleId, productRoleTable.id))
      .where(eq(productUserTable.email, email))
      .limit(1);

    if (!account) {
      return null;
    }

    const { roleCode, ...data } = account;
    const role = accountRolesByCode.get(roleCode);
    if (!role) {
      throw new Error('The product account has an unsupported role.');
    }

    return { ...data, role };
  }

  async create(account: NewAccount): Promise<Account> {
    const { role, ...data } = account;
    const [productRole] = await this.database
      .select({ id: productRoleTable.id })
      .from(productRoleTable)
      .where(eq(productRoleTable.code, productRoleCodes[role]))
      .limit(1);

    if (!productRole) {
      throw new Error('The requested role is missing from the product catalog.');
    }

    const [createdAccount] = await this.database
      .insert(productUserTable)
      .values({ ...data, roleId: productRole.id })
      .onConflictDoNothing({ target: productUserTable.email })
      .returning(accountColumns);

    if (!createdAccount) {
      throw new AccountEmailAlreadyExistsError();
    }

    return { ...createdAccount, role };
  }
}
