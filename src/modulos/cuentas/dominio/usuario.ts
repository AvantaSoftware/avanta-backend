import { pgTable, serial, text, check, timestamp, boolean } from "drizzle-orm/pg-core";
import { sql } from 'drizzle-orm'

export const account = pgTable('account', {
  uuid: text('uuid').default(sql`gen_random_uuid()`),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  password: text('password').notNull(),
  role: text('role').notNull().default('user'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (table) => [
  check('password_range', sql`${table.password} BETWEEN 8 AND 78`),
  check('name_range', sql`${table.name} >= BETWEEN 1 AND 100`),

])