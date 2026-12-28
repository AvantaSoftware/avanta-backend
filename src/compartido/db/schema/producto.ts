// Esquema de avanta_product. Las vistas se crean en la migración SQL (.existing()).
import {
  pgSchema,
  foreignKey,
  unique,
  check,
  uuid,
  smallint,
  varchar,
  text,
  boolean,
  timestamp,
  char,
  bigint,
  numeric,
  jsonb,
  primaryKey,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

export const producto = pgSchema('producto');

export const usuarioInProducto = producto.table(
  'usuario',
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    organizacionId: uuid('organizacion_id'),
    rolId: smallint('rol_id').notNull(),
    email: varchar({ length: 254 }).notNull(),
    nombre: varchar({ length: 120 }).notNull(),
    passwordHash: text('password_hash').notNull(),
    activo: boolean().default(true).notNull(),
    ultimoAccesoEn: timestamp('ultimo_acceso_en', { withTimezone: true, mode: 'string' }),
    creadoEn: timestamp('creado_en', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
    actualizadoEn: timestamp('actualizado_en', { withTimezone: true, mode: 'string' })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.organizacionId],
      foreignColumns: [organizacionInProducto.id],
      name: 'usuario_organizacion_id_fkey',
    }),
    foreignKey({
      columns: [table.rolId],
      foreignColumns: [rolInProducto.id],
      name: 'usuario_rol_id_fkey',
    }),
    unique('usuario_email_key').on(table.email),
    check('usuario_email_check', sql`(email)::text = lower((email)::text)`),
  ],
);

export const sesionInProducto = producto.table(
  'sesion',
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    usuarioId: uuid('usuario_id').notNull(),
    tokenSha256: char('token_sha256', { length: 64 }).notNull(),
    creadaEn: timestamp('creada_en', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
    expiraEn: timestamp('expira_en', { withTimezone: true, mode: 'string' }).notNull(),
    revocadaEn: timestamp('revocada_en', { withTimezone: true, mode: 'string' }),
    reemplazadaPor: uuid('reemplazada_por'),
    agente: varchar({ length: 300 }),
  },
  (table) => [
    foreignKey({
      columns: [table.usuarioId],
      foreignColumns: [usuarioInProducto.id],
      name: 'sesion_usuario_id_fkey',
    }),
    foreignKey({
      columns: [table.reemplazadaPor],
      foreignColumns: [table.id],
      name: 'sesion_reemplazada_por_fkey',
    }),
    unique('sesion_token_sha256_key').on(table.tokenSha256),
    unique('sesion_reemplazada_por_key').on(table.reemplazadaPor),
    check('sesion_token_sha256_check', sql`token_sha256 ~ '^[0-9a-f]{64}$'::text`),
    check('sesion_check', sql`expira_en > creada_en`),
    check('sesion_check1', sql`reemplazada_por <> id`),
  ],
);

export const contratoSeguidoInProducto = producto.table(
  'contrato_seguido',
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    usuarioId: uuid('usuario_id').notNull(),
    contratoId: varchar('contrato_id', { length: 64 }).notNull(),
    nota: varchar({ length: 500 }),
    creadoEn: timestamp('creado_en', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
    actualizadoEn: timestamp('actualizado_en', { withTimezone: true, mode: 'string' })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.usuarioId],
      foreignColumns: [usuarioInProducto.id],
      name: 'contrato_seguido_usuario_id_fkey',
    }),
    unique('contrato_seguido_usuario_id_contrato_id_key').on(table.usuarioId, table.contratoId),
  ],
);

export const solicitudAnalisisInProducto = producto.table(
  'solicitud_analisis',
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    usuarioId: uuid('usuario_id').notNull(),
    contratoId: varchar('contrato_id', { length: 64 }).notNull(),
    estadoCodigo: varchar('estado_codigo', { length: 20 }).default('recibida').notNull(),
    motivo: varchar({ length: 500 }),
    creadoEn: timestamp('creado_en', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
    actualizadoEn: timestamp('actualizado_en', { withTimezone: true, mode: 'string' })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.usuarioId],
      foreignColumns: [usuarioInProducto.id],
      name: 'solicitud_analisis_usuario_id_fkey',
    }),
    foreignKey({
      columns: [table.estadoCodigo],
      foreignColumns: [estadoSolicitudInProducto.codigo],
      name: 'solicitud_analisis_estado_codigo_fkey',
    }),
  ],
);

export const fichaEmitidaInProducto = producto.table(
  'ficha_emitida',
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    usuarioId: uuid('usuario_id').notNull(),
    contratoId: varchar('contrato_id', { length: 64 }).notNull(),
    // You can use { mode: "bigint" } if numbers are exceeding js number limitations
    versionPublicacion: bigint('version_publicacion', { mode: 'number' }).notNull(),
    versionModelo: varchar('version_modelo', { length: 20 }),
    versionReglasId: smallint('version_reglas_id').notNull(),
    probabilidad: numeric({ precision: 5, scale: 4 }),
    confianza: varchar({ length: 5 }),
    motivo: varchar({ length: 300 }),
    contenido: jsonb().notNull(),
    contenidoSha256: char('contenido_sha256', { length: 64 }).notNull(),
    emitidaEn: timestamp('emitida_en', { withTimezone: true, mode: 'string' })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.usuarioId],
      foreignColumns: [usuarioInProducto.id],
      name: 'ficha_emitida_usuario_id_fkey',
    }),
    foreignKey({
      columns: [table.versionReglasId],
      foreignColumns: [versionReglasInProducto.id],
      name: 'ficha_emitida_version_reglas_id_fkey',
    }),
    check(
      'ficha_emitida_probabilidad_check',
      sql`(probabilidad >= (0)::numeric) AND (probabilidad <= (1)::numeric)`,
    ),
    check(
      'ficha_emitida_confianza_check',
      sql`(confianza)::text = ANY ((ARRAY['alta'::character varying, 'media'::character varying, 'baja'::character varying])::text[])`,
    ),
    check('ficha_emitida_contenido_sha256_check', sql`contenido_sha256 ~ '^[0-9a-f]{64}$'::text`),
  ],
);

export const rolInProducto = producto.table(
  'rol',
  {
    id: smallint()
      .primaryKey()
      .generatedAlwaysAsIdentity({
        name: 'rol_id_seq',
        startWith: 1,
        increment: 1,
        minValue: 1,
        maxValue: 32767,
        cache: 1,
      }),
    codigo: varchar({ length: 30 }).notNull(),
    nombre: varchar({ length: 60 }).notNull(),
  },
  (table) => [unique('rol_codigo_key').on(table.codigo)],
);

export const organizacionInProducto = producto.table(
  'organizacion',
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    nombre: varchar({ length: 200 }).notNull(),
    nit: char({ length: 9 }),
    activa: boolean().default(true).notNull(),
    creadoEn: timestamp('creado_en', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
  },
  (table) => [
    unique('organizacion_nit_key').on(table.nit),
    check('organizacion_nit_check', sql`nit ~ '^[0-9]{9}$'::text`),
  ],
);

export const estadoSolicitudInProducto = producto.table('estado_solicitud', {
  codigo: varchar({ length: 20 }).primaryKey().notNull(),
  nombre: varchar({ length: 60 }).notNull(),
  esFinal: boolean('es_final').notNull(),
});

export const versionReglasInProducto = producto.table(
  'version_reglas',
  {
    id: smallint()
      .primaryKey()
      .generatedAlwaysAsIdentity({
        name: 'version_reglas_id_seq',
        startWith: 1,
        increment: 1,
        minValue: 1,
        maxValue: 32767,
        cache: 1,
      }),
    nombre: varchar({ length: 40 }).notNull(),
    descripcion: text(),
    vigenteDesde: timestamp('vigente_desde', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    unique('version_reglas_nombre_key').on(table.nombre),
    unique('version_reglas_vigente_desde_key').on(table.vigenteDesde),
  ],
);

export const reglaAlertaInProducto = producto.table('regla_alerta', {
  codigo: char({ length: 5 }).primaryKey().notNull(),
  nombre: varchar({ length: 80 }).notNull(),
  descripcion: text(),
  calculableMvp: boolean('calculable_mvp').notNull(),
});

export const salarioMinimoInProducto = producto.table(
  'salario_minimo',
  {
    anio: smallint().primaryKey().notNull(),
    valor: numeric({ precision: 12, scale: 2 }).notNull(),
    decreto: varchar({ length: 80 }).notNull(),
  },
  () => [check('salario_minimo_valor_check', sql`valor > (0)::numeric`)],
);

export const bandaRiesgoInProducto = producto.table(
  'banda_riesgo',
  {
    versionId: smallint('version_id').notNull(),
    codigo: varchar({ length: 10 }).notNull(),
    probMin: numeric('prob_min', { precision: 5, scale: 4 }).notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.versionId],
      foreignColumns: [versionReglasInProducto.id],
      name: 'banda_riesgo_version_id_fkey',
    }),
    primaryKey({ columns: [table.versionId, table.codigo], name: 'banda_riesgo_pkey' }),
    unique('banda_riesgo_version_id_prob_min_key').on(table.versionId, table.probMin),
    check(
      'banda_riesgo_codigo_check',
      sql`(codigo)::text = ANY ((ARRAY['bajo'::character varying, 'medio'::character varying, 'alto'::character varying])::text[])`,
    ),
    check(
      'banda_riesgo_prob_min_check',
      sql`(prob_min >= (0)::numeric) AND (prob_min <= (1)::numeric)`,
    ),
  ],
);

export const alertaEmitidaInProducto = producto.table(
  'alerta_emitida',
  {
    fichaId: uuid('ficha_id').notNull(),
    reglaCodigo: char('regla_codigo', { length: 5 }).notNull(),
    estado: varchar({ length: 13 }).notNull(),
    valorObservado: numeric('valor_observado', { precision: 14, scale: 4 }),
  },
  (table) => [
    foreignKey({
      columns: [table.fichaId],
      foreignColumns: [fichaEmitidaInProducto.id],
      name: 'alerta_emitida_ficha_id_fkey',
    }),
    foreignKey({
      columns: [table.reglaCodigo],
      foreignColumns: [reglaAlertaInProducto.codigo],
      name: 'alerta_emitida_regla_codigo_fkey',
    }),
    primaryKey({ columns: [table.fichaId, table.reglaCodigo], name: 'alerta_emitida_pkey' }),
    check(
      'alerta_emitida_estado_check',
      sql`(estado)::text = ANY ((ARRAY['activa'::character varying, 'inactiva'::character varying, 'no_calculable'::character varying])::text[])`,
    ),
    check(
      'alerta_emitida_check',
      sql`((estado)::text <> 'no_calculable'::text) OR (valor_observado IS NULL)`,
    ),
  ],
);

export const umbralReglaInProducto = producto.table(
  'umbral_regla',
  {
    versionId: smallint('version_id').notNull(),
    reglaCodigo: char('regla_codigo', { length: 5 }).notNull(),
    parametro: varchar({ length: 40 }).notNull(),
    valor: numeric({ precision: 14, scale: 4 }).notNull(),
    unidad: varchar({ length: 20 }).notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.versionId],
      foreignColumns: [versionReglasInProducto.id],
      name: 'umbral_regla_version_id_fkey',
    }),
    foreignKey({
      columns: [table.reglaCodigo],
      foreignColumns: [reglaAlertaInProducto.codigo],
      name: 'umbral_regla_regla_codigo_fkey',
    }),
    primaryKey({
      columns: [table.versionId, table.reglaCodigo, table.parametro],
      name: 'umbral_regla_pkey',
    }),
    check(
      'umbral_regla_unidad_check',
      sql`(unidad)::text = ANY ((ARRAY['proporcion'::character varying, 'dias'::character varying, 'puntos'::character varying])::text[])`,
    ),
  ],
);
export const vFichaEmitidaInProducto = producto
  .view('v_ficha_emitida', {
    id: uuid(),
    usuarioId: uuid('usuario_id'),
    contratoId: varchar('contrato_id', { length: 64 }),
    // You can use { mode: "bigint" } if numbers are exceeding js number limitations
    versionPublicacion: bigint('version_publicacion', { mode: 'number' }),
    versionModelo: varchar('version_modelo', { length: 20 }),
    versionReglasId: smallint('version_reglas_id'),
    probabilidad: numeric({ precision: 5, scale: 4 }),
    confianza: varchar({ length: 5 }),
    motivo: varchar({ length: 300 }),
    contenido: jsonb(),
    contenidoSha256: char('contenido_sha256', { length: 64 }),
    emitidaEn: timestamp('emitida_en', { withTimezone: true, mode: 'string' }),
    banda: varchar({ length: 10 }),
  })
  .existing();

export const vVersionReglasVigenteInProducto = producto
  .view('v_version_reglas_vigente', {
    id: smallint(),
    nombre: varchar({ length: 40 }),
    descripcion: text(),
    vigenteDesde: timestamp('vigente_desde', { withTimezone: true, mode: 'string' }),
  })
  .existing();
