import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Pool } from 'pg';

type Ownership = {
  base: string;
  esquema: string;
  rol_aplicacion: string;
  tablas: Record<string, string[]>;
};

async function verificarPermisos(): Promise<void> {
  const connectionString = process.env.PRODUCT_TEST_DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      'PRODUCT_TEST_DATABASE_URL debe apuntar a una base de prueba de avanta_product.',
    );
  }

  const declarado = Bun.YAML.parse(readFileSync('ownership.yaml', 'utf8')) as Ownership;
  const pool = new Pool({ connectionString });

  try {
    const { rows } = await pool.query<{ tabla: string; permisos: string[] }>(
      `SELECT c.relname AS tabla,
              array_remove(ARRAY[
                CASE WHEN has_table_privilege($2, c.oid, 'SELECT') THEN 'SELECT' END,
                CASE WHEN has_table_privilege($2, c.oid, 'INSERT') THEN 'INSERT' END,
                CASE WHEN has_table_privilege($2, c.oid, 'UPDATE') THEN 'UPDATE' END,
                CASE WHEN has_table_privilege($2, c.oid, 'DELETE') THEN 'DELETE' END,
                CASE WHEN has_table_privilege($2, c.oid, 'TRUNCATE') THEN 'TRUNCATE' END,
                CASE WHEN has_table_privilege($2, c.oid, 'REFERENCES') THEN 'REFERENCES' END,
                CASE WHEN has_table_privilege($2, c.oid, 'TRIGGER') THEN 'TRIGGER' END
              ], NULL)::text[] AS permisos
         FROM pg_class c
         JOIN pg_namespace n ON n.oid = c.relnamespace
        WHERE n.nspname = $1 AND c.relkind IN ('r', 'p', 'v', 'm')`,
      [declarado.esquema, declarado.rol_aplicacion],
    );

    const real = Object.fromEntries(rows.map(({ tabla, permisos }) => [tabla, permisos.sort()]));
    const esperado = Object.fromEntries(
      Object.entries(declarado.tablas).map(([tabla, permisos]) => [tabla, [...permisos].sort()]),
    );

    assert.deepEqual(real, esperado);
    console.log(`Permisos de ${declarado.rol_aplicacion}: ${rows.length} objetos coinciden.`);
  } finally {
    await pool.end();
  }
}

void verificarPermisos().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
