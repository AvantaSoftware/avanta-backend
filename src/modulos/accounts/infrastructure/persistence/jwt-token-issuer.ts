import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { TokenIssuer } from '../../application/ports/token-issuer';
import type { AccountRole } from '../../domain/account-role';

@Injectable()
export class JwtTokenIssuer implements TokenIssuer {
  constructor(private readonly jwtService: JwtService) {}

  issue(accountId: string, role: AccountRole): Promise<string> {
    return this.jwtService.signAsync({ sub: accountId, role });
  }
}
