import { Module, type Provider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { ACCOUNT_REPOSITORY } from './application/ports/account-repository';
import { PASSWORD_HASHER } from './application/ports/password-hasher';
import { TOKEN_ISSUER } from './application/ports/token-issuer';
import { RegisterAccount } from './application/use-cases/register-account';
import { AccountsController } from './infrastructure/http/accounts.controller';
import { Argon2PasswordHasher } from './infrastructure/persistence/argon2-password-hasher';
import { DrizzleAccountRepository } from './infrastructure/persistence/drizzle-account.repository';
import { JwtTokenIssuer } from './infrastructure/persistence/jwt-token-issuer';

const accountRepositoryProvider: Provider = {
  provide: ACCOUNT_REPOSITORY,
  useClass: DrizzleAccountRepository,
};

const passwordHasherProvider: Provider = {
  provide: PASSWORD_HASHER,
  useClass: Argon2PasswordHasher,
};

const tokenIssuerProvider: Provider = {
  provide: TOKEN_ISSUER,
  useClass: JwtTokenIssuer,
};

const registerAccountProvider: Provider = {
  provide: RegisterAccount,
  inject: [ACCOUNT_REPOSITORY, PASSWORD_HASHER, TOKEN_ISSUER],
  useFactory: (
    accountRepository: DrizzleAccountRepository,
    passwordHasher: Argon2PasswordHasher,
    tokenIssuer: JwtTokenIssuer,
  ) => new RegisterAccount(accountRepository, passwordHasher, tokenIssuer),
};

@Module({
  imports: [
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>('JWT_SECRET'),
        signOptions: { expiresIn: '15m' },
      }),
    }),
  ],
  controllers: [AccountsController],
  providers: [
    accountRepositoryProvider,
    passwordHasherProvider,
    tokenIssuerProvider,
    registerAccountProvider,
  ],
})
export class AccountsModule {}
