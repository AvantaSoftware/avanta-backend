import { defineConfig } from 'drizzle-kit';

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error('DATABASE_URL es obligatorio para ejecutar Drizzle Kit.');
}

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/compartido/db/schema/index.ts',
  out: './drizzle',
  dbCredentials: { url: databaseUrl },
});