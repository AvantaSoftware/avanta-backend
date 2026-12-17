import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const registerAccountSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    email: z
      .string()
      .trim()
      .email()
      .max(254)
      .transform((email) => email.toLowerCase()),
    password: z.string().min(8).max(128),
  })
  .strict();

export class RegisterAccountDto extends createZodDto(registerAccountSchema) {}
