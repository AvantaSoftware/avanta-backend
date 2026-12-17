import {
  ConflictException,
  Controller,
  Post,
  Body,
  UsePipes,
} from '@nestjs/common';
import { ZodValidationPipe } from 'nestjs-zod';
import { AccountEmailAlreadyExistsError } from '../../application/errors/account-email-already-exists.error';
import { RegisterAccount } from '../../application/use-cases/register-account';
import { RegisterAccountDto } from './register-account.dto';

@Controller('accounts')
export class AccountsController {
  constructor(private readonly registerAccount: RegisterAccount) {}

  @Post()
  @UsePipes(ZodValidationPipe)  
  async register(@Body() input: RegisterAccountDto) {
    try {
      return await this.registerAccount.execute(input);
    } catch (error) {
      if (error instanceof AccountEmailAlreadyExistsError) {
        throw new ConflictException(error.message);
      }

      throw error;
    }
  }
}
