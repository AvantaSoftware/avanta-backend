-- SQL del DER (tablas, restricciones y vistas). La foto en meta/ sale del esquema TypeScript.
CREATE SCHEMA producto;
SET LOCAL search_path TO producto, pg_catalog;

CREATE TABLE organizacion (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre varchar(200) NOT NULL,
    nit char(9) UNIQUE CHECK (nit ~ '^[0-9]{9}$'),
    activa boolean NOT NULL DEFAULT true,
    creado_en timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE rol (
    id smallint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    codigo varchar(30) NOT NULL UNIQUE,
    nombre varchar(60) NOT NULL
);

CREATE TABLE usuario (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organizacion_id uuid REFERENCES organizacion(id),
    rol_id smallint NOT NULL REFERENCES rol(id),
    email varchar(254) NOT NULL UNIQUE CHECK (email = lower(email)),
    nombre varchar(120) NOT NULL,
    password_hash text NOT NULL,
    activo boolean NOT NULL DEFAULT true,
    ultimo_acceso_en timestamptz,
    creado_en timestamptz NOT NULL DEFAULT now(),
    actualizado_en timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE sesion (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id uuid NOT NULL REFERENCES usuario(id),
    token_sha256 char(64) NOT NULL UNIQUE CHECK (token_sha256 ~ '^[0-9a-f]{64}$'),
    creada_en timestamptz NOT NULL DEFAULT now(),
    expira_en timestamptz NOT NULL CHECK (expira_en > creada_en),
    revocada_en timestamptz,
    reemplazada_por uuid UNIQUE REFERENCES sesion(id),
    agente varchar(300),
    CHECK (reemplazada_por <> id)
);

CREATE TABLE contrato_seguido (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id uuid NOT NULL REFERENCES usuario(id),
    contrato_id varchar(64) NOT NULL,
    nota varchar(500),
    creado_en timestamptz NOT NULL DEFAULT now(),
    actualizado_en timestamptz NOT NULL DEFAULT now(),
    UNIQUE (usuario_id, contrato_id)
);

CREATE TABLE estado_solicitud (
    codigo varchar(20) PRIMARY KEY,
    nombre varchar(60) NOT NULL,
    es_final boolean NOT NULL
);

CREATE TABLE solicitud_analisis (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id uuid NOT NULL REFERENCES usuario(id),
    contrato_id varchar(64) NOT NULL,
    estado_codigo varchar(20) NOT NULL DEFAULT 'recibida' REFERENCES estado_solicitud(codigo),
    motivo varchar(500),
    creado_en timestamptz NOT NULL DEFAULT now(),
    actualizado_en timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE version_reglas (
    id smallint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre varchar(40) NOT NULL UNIQUE,
    descripcion text,
    vigente_desde timestamptz NOT NULL UNIQUE
);

CREATE TABLE regla_alerta (
    codigo char(5) PRIMARY KEY,
    nombre varchar(80) NOT NULL,
    descripcion text,
    calculable_mvp boolean NOT NULL
);

CREATE TABLE umbral_regla (
    version_id smallint REFERENCES version_reglas(id),
    regla_codigo char(5) REFERENCES regla_alerta(codigo),
    parametro varchar(40),
    valor numeric(14,4) NOT NULL,
    unidad varchar(20) NOT NULL CHECK (unidad IN ('proporcion', 'dias', 'puntos')),
    PRIMARY KEY (version_id, regla_codigo, parametro)
);

CREATE TABLE banda_riesgo (
    version_id smallint REFERENCES version_reglas(id),
    codigo varchar(10) CHECK (codigo IN ('bajo', 'medio', 'alto')),
    prob_min numeric(5,4) NOT NULL CHECK (prob_min BETWEEN 0 AND 1),
    PRIMARY KEY (version_id, codigo),
    UNIQUE (version_id, prob_min)
);

CREATE TABLE salario_minimo (
    anio smallint PRIMARY KEY,
    valor numeric(12,2) NOT NULL CHECK (valor > 0),
    decreto varchar(80) NOT NULL
);

CREATE TABLE ficha_emitida (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id uuid NOT NULL REFERENCES usuario(id),
    contrato_id varchar(64) NOT NULL,
    version_publicacion bigint NOT NULL,
    version_modelo varchar(20),
    version_reglas_id smallint NOT NULL REFERENCES version_reglas(id),
    probabilidad numeric(5,4) CHECK (probabilidad BETWEEN 0 AND 1),
    confianza varchar(5) CHECK (confianza IN ('alta', 'media', 'baja')),
    motivo varchar(300),
    contenido jsonb NOT NULL,
    contenido_sha256 char(64) NOT NULL CHECK (contenido_sha256 ~ '^[0-9a-f]{64}$'),
    emitida_en timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE alerta_emitida (
    ficha_id uuid REFERENCES ficha_emitida(id),
    regla_codigo char(5) REFERENCES regla_alerta(codigo),
    estado varchar(13) NOT NULL CHECK (estado IN ('activa', 'inactiva', 'no_calculable')),
    valor_observado numeric(14,4),
    PRIMARY KEY (ficha_id, regla_codigo),
    CHECK (estado <> 'no_calculable' OR valor_observado IS NULL)
);

CREATE VIEW v_ficha_emitida AS
SELECT ficha.*, banda.codigo AS banda
FROM ficha_emitida AS ficha
LEFT JOIN LATERAL (
    SELECT riesgo.codigo
    FROM banda_riesgo AS riesgo
    WHERE riesgo.version_id = ficha.version_reglas_id
      AND riesgo.prob_min <= ficha.probabilidad
    ORDER BY riesgo.prob_min DESC
    LIMIT 1
) AS banda ON true;

CREATE VIEW v_version_reglas_vigente AS
SELECT id, nombre, descripcion, vigente_desde
FROM version_reglas
WHERE vigente_desde <= now()
ORDER BY vigente_desde DESC
LIMIT 1;
