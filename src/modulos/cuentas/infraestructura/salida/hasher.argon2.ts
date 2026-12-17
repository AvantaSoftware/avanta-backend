import { Injectable } from '@nestjs/common';
import * as argon2 from 'argon2';
import { Hasher } from '../../aplicacion/puertos/hasher';

@Injectable()
export class HasherArgon2 implements Hasher {

  async hash(password: string): Promise<string> {
    return argon2.hash(password, {
      type: argon2.argon2id,
    });
  }

  async verify(
    hash: string,
    password: string
  ): Promise<boolean> {
    return argon2.verify(hash, password);
  }
}