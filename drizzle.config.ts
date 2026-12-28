import { defineConfig } from 'drizzle-kit';

// Generar no necesita base de datos. Migrar se hace con `bun run db:migrate`.
export default defineConfig({
  dialect: 'postgresql',
  schema: './src/compartido/db/schema/producto.ts',
  schemaFilter: ['producto'],
  out: './drizzle',
});
