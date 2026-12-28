SET LOCAL search_path TO producto, pg_catalog;

REVOKE ALL ON SCHEMA producto FROM PUBLIC;
GRANT USAGE ON SCHEMA producto TO backend_app;

REVOKE ALL ON ALL TABLES IN SCHEMA producto FROM PUBLIC, backend_app;
GRANT SELECT, INSERT, UPDATE, DELETE
ON usuario, sesion, contrato_seguido, solicitud_analisis TO backend_app;
GRANT SELECT, INSERT ON ficha_emitida, alerta_emitida TO backend_app;
GRANT SELECT ON rol, organizacion, estado_solicitud, version_reglas, regla_alerta,
    umbral_regla, banda_riesgo, salario_minimo, v_ficha_emitida, v_version_reglas_vigente
TO backend_app;
