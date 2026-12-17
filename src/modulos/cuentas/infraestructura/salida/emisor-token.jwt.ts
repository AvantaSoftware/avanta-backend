import { JwtService } from "@nestjs/jwt";
import { EmisorToken } from "../../aplicacion/puertos/emisor-token";
import { Injectable } from "@nestjs/common";
import { Role } from "../../dominio/rol";

@Injectable()
export class EmisorTokenJwt implements EmisorToken {
  constructor(private readonly jwtService: JwtService) {}

  async emitir(accountId: string, role: Role): Promise<string> {
    return this.jwtService.signAsync({
      sub: accountId,
      role,
    });
  }
}