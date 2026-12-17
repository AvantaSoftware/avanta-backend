import { describe, expect, it } from 'bun:test';
import { AccountEmailAlreadyExistsError } from '../../src/modulos/accounts/application/errors/account-email-already-exists.error';
import type { AccountRepository } from '../../src/modulos/accounts/application/ports/account-repository';
import type { PasswordHasher } from '../../src/modulos/accounts/application/ports/password-hasher';
import type { TokenIssuer } from '../../src/modulos/accounts/application/ports/token-issuer';
import { RegisterAccount } from '../../src/modulos/accounts/application/use-cases/register-account';
import { AccountRole } from '../../src/modulos/accounts/domain/account-role';
import type { Account, NewAccount } from '../../src/modulos/accounts/domain/account';

describe('RegisterAccount', () => {
  it('creates a normalized account, hashes its password, and returns a token', async () => {
    let savedAccount: NewAccount | undefined;
    const accountRepository: AccountRepository = {
      findByEmail: async () => null,
      create: async (account) => {
        savedAccount = account;
        return {
          ...account,
          id: 'account-id',
          createdAt: new Date('2026-01-01T00:00:00.000Z'),
        };
      },
    };
    const passwordHasher: PasswordHasher = {
      hash: async (password) => `hashed:${password}`,
      verify: async () => false,
    };
    const tokenIssuer: TokenIssuer = {
      issue: async (accountId, role) => `${accountId}:${role}`,
    };
    const registerAccount = new RegisterAccount(
      accountRepository,
      passwordHasher,
      tokenIssuer,
    );

    const result = await registerAccount.execute({
      name: '  Ada Lovelace  ',
      email: '  ADA@example.com ',
      password: 'a-secure-password',
    });

    expect(savedAccount).toEqual({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      passwordHash: 'hashed:a-secure-password',
      role: AccountRole.CLIENT,
    });
    expect(result).toEqual({
      account: {
        id: 'account-id',
        name: 'Ada Lovelace',
        email: 'ada@example.com',
        role: AccountRole.CLIENT,
        createdAt: new Date('2026-01-01T00:00:00.000Z'),
      },
      accessToken: `account-id:${AccountRole.CLIENT}`,
    });
    expect(result.account).not.toHaveProperty('passwordHash');
  });

  it('rejects duplicate email addresses before hashing or creating an account', async () => {
    const existingAccount: Account = {
      id: 'existing-id',
      name: 'Existing Account',
      email: 'existing@example.com',
      passwordHash: 'already-hashed',
      role: AccountRole.CLIENT,
      createdAt: new Date(),
    };
    const accountRepository: AccountRepository = {
      findByEmail: async () => existingAccount,
      create: async () => {
        throw new Error('create should not be called');
      },
    };
    const passwordHasher: PasswordHasher = {
      hash: async () => {
        throw new Error('hash should not be called');
      },
      verify: async () => false,
    };
    const tokenIssuer: TokenIssuer = {
      issue: async () => {
        throw new Error('issue should not be called');
      },
    };
    const registerAccount = new RegisterAccount(
      accountRepository,
      passwordHasher,
      tokenIssuer,
    );

    await expect(
      registerAccount.execute({
        name: 'Duplicate',
        email: ' EXISTING@example.com ',
        password: 'a-secure-password',
      }),
    ).rejects.toBeInstanceOf(AccountEmailAlreadyExistsError);
  });
});
