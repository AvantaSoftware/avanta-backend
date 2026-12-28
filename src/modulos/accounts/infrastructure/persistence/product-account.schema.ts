import { pgSchema, smallint, text, timestamp, uuid, varchar } from 'drizzle-orm/pg-core';

const producto = pgSchema('producto');

export const productRoleTable = producto.table('rol', {
  id: smallint('id').primaryKey().generatedAlwaysAsIdentity(),
  code: varchar('codigo', { length: 30 }).notNull().unique(),
});

export const productUserTable = producto.table('usuario', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('nombre', { length: 120 }).notNull(),
  email: varchar('email', { length: 254 }).notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  roleId: smallint('rol_id')
    .notNull()
    .references(() => productRoleTable.id),
  createdAt: timestamp('creado_en', { withTimezone: true }).notNull().defaultNow(),
});
