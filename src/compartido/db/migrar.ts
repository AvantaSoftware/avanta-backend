// Aplica las migraciones pendientes de drizzle/ como product_owner.
// Uso: MIGRATION_DATABASE_URL=postgresql://product_migrator:...@.../avanta_product bun run db:migrate
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { Pool } from 'pg';

async function migrar(): Promise<void> {
  const connectionString = process.env.MIGRATION_DATABASE_URL;
  if (!connectionString) {
    throw new Error('MIGRATION_DATABASE_URL es obligatoria (usuario product_migrator).');
  }

  const pool = new Pool({ connectionString, options: '-c role=product_owner' });
  try {
    await migrate(drizzle(pool), { migrationsFolder: 'drizzle' });
    console.log('Migraciones al día.');
  } finally {
    await pool.end();
  }
}

migrar().catch((error: unknown) => {
  // Solo el mensaje: el objeto de error de pg puede incluir la conexión con su contraseña.
  const causa = (error as { cause?: Error }).cause ?? (error as Error);
  console.error(`La migración falló: ${causa.message}`);
  process.exitCode = 1;
});
