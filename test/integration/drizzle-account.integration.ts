import 'reflect-metadata';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from '../../src/compartido/db/schema';
import { AccountEmailAlreadyExistsError } from '../../src/modulos/accounts/application/errors/account-email-already-exists.error';
import { RegisterAccount } from '../../src/modulos/accounts/application/use-cases/register-account';
import { AccountRole } from '../../src/modulos/accounts/domain/account-role';
import { DrizzleAccountRepository } from '../../src/modulos/accounts/infrastructure/persistence/drizzle-account.repository';

async function verifyAccounts(): Promise<void> {
  const connectionString = process.env.PRODUCT_TEST_DATABASE_URL;
  if (!connectionString) {
    throw new Error('PRODUCT_TEST_DATABASE_URL debe apuntar a una base de prueba de avanta_product.');
  }

  const pool = new Pool({ connectionString });
  const repository = new DrizzleAccountRepository(drizzle(pool, { schema }));
  const register = new RegisterAccount(
    repository,
    { hash: async () => 'fixture-hash', verify: async () => false },
    { issue: async (id, role) => `${id}:${role}` },
  );
  const label = randomUUID();

  try {
    const email = `${label}@example.invalid`;
    assert.equal(await repository.findByEmail(email), null);
    const result = await register.execute({
      name: ' Cuenta de prueba ',
      email: ` ${email.toUpperCase()} `,
      password: 'fixture-password',
    });
    assert.equal(result.account.name, 'Cuenta de prueba');
    assert.equal(result.account.email, email);
    assert.equal(result.account.role, AccountRole.CLIENT);
    assert.equal(result.accessToken, `${result.account.id}:CLIENT`);
    assert.equal('passwordHash' in result.account, false);
    assert.deepEqual(await repository.findByEmail(email), {
      ...result.account,
      passwordHash: 'fixture-hash',
    });

    const duplicate = {
      email: `race-${email}`,
      name: 'Registro concurrente',
      passwordHash: 'fixture-hash',
      role: AccountRole.CLIENT,
    };
    const attempts = await Promise.allSettled([
      repository.create(duplicate),
      repository.create(duplicate),
    ]);
    assert.equal(attempts.filter((attempt) => attempt.status === 'fulfilled').length, 1);
    const rejected = attempts.find((attempt) => attempt.status === 'rejected');
    assert.ok(rejected?.reason instanceof AccountEmailAlreadyExistsError);

    for (const role of [AccountRole.ADMIN, AccountRole.SUPERVISOR]) {
      const roleEmail = `${role.toLowerCase()}-${email}`;
      const created = await repository.create({ ...duplicate, email: roleEmail, role });
      assert.deepEqual(await repository.findByEmail(roleEmail), created);
      assert.equal(created.role, role);
    }
  } finally {
    await pool.end();
  }
}

void verifyAccounts().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
