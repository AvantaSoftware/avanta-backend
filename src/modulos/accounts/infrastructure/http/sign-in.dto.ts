import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const signInSchema = z
  .object({
    email: z
      .string()
      .trim()
      .email()
      .max(254)
      .transform((email) => email.toLowerCase()),
    password: z.string().min(1).max(128),
  })
  .strict();

export class SignInDto extends createZodDto(signInSchema) {}
