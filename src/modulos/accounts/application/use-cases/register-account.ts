import { AccountEmailAlreadyExistsError } from '../errors/account-email-already-exists.error';
import type { AccountRepository } from '../ports/account-repository';
import type { PasswordHasher } from '../ports/password-hasher';
import type { TokenIssuer } from '../ports/token-issuer';
import { AccountRole } from '../../domain/account-role';
import type { PublicAccount } from '../../domain/account';

export interface RegisterAccountInput {
  name: string;
  email: string;
  password: string;
}

export interface RegisterAccountResult {
  account: PublicAccount;
  accessToken: string;
}

export class RegisterAccount {
  constructor(
    private readonly accountRepository: AccountRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokenIssuer: TokenIssuer,
  ) {}

  async execute(input: RegisterAccountInput): Promise<RegisterAccountResult> {
    const name = input.name.trim();
    const email = input.email.trim().toLowerCase();

    if (await this.accountRepository.findByEmail(email)) {
      throw new AccountEmailAlreadyExistsError();
    }

    const account = await this.accountRepository.create({
      name,
      email,
      passwordHash: await this.passwordHasher.hash(input.password),
      role: AccountRole.CLIENT,
    });
    const accessToken = await this.tokenIssuer.issue(account.id, account.role);
    const publicAccount = {
      id: account.id,
      name: account.name,
      email: account.email,
      role: account.role,
      createdAt: account.createdAt,
    };

    return { account: publicAccount, accessToken };
  }
}
