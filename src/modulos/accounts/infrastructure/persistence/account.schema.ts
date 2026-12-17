import { sql } from 'drizzle-orm';
import { check, pgTable, text, timestamp, unique, uuid, varchar } from 'drizzle-orm/pg-core';
import { AccountRole } from '../../domain/account-role';

export const accountTable = pgTable(
  'account',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    name: varchar('name', { length: 100 }).notNull(),
    email: varchar('email', { length: 254 }).notNull(),
    passwordHash: text('password_hash').notNull(),
    role: text('role').$type<AccountRole>().notNull().default(AccountRole.CLIENT),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    unique('account_email_unique').on(table.email),
    check('account_role_check', sql`${table.role} IN ('ADMIN', 'CLIENT', 'SUPERVISOR')`),
  ],
);
