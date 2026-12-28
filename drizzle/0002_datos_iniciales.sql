SET LOCAL search_path TO producto, pg_catalog;

INSERT INTO rol (codigo, nombre) VALUES
    ('suscriptor', 'Suscriptor'),
    ('analista', 'Analista'),
    ('admin', 'Administrador');

INSERT INTO estado_solicitud (codigo, nombre, es_final) VALUES
    ('recibida', 'Recibida', false),
    ('en_proceso', 'En proceso', false),
    ('completada', 'Completada', true),
    ('rechazada', 'Rechazada', true);

INSERT INTO regla_alerta (codigo, nombre, descripcion, calculable_mvp) VALUES
    ('RN-01', 'Divergencia entre fuentes', 'Compara el avance físico entre fuentes.', false),
    ('RN-02', 'Avance regresivo', 'Detecta disminuciones del avance físico reportado.', false),
    ('RN-03', 'Desfase pago-obra', 'Compara el porcentaje pagado con el avance físico.', false),
    ('RN-04', 'Tope de adiciones', 'Compara las adiciones con el valor inicial en SMMLV.', true),
    ('RN-05', 'Suspensión al límite', 'Evalúa suspensiones cercanas al fin y prórrogas acumuladas.', true),
    ('RN-06', 'Riesgo de origen', 'Evalúa oferentes y el plazo inicial cuando hay datos suficientes.', true);

INSERT INTO version_reglas (nombre, descripcion, vigente_desde)
VALUES (
    '2026.1-provisional',
    'Umbrales documentados para el MVP de Avanta.',
    '2026-12-17 00:00:00-05'::timestamptz
);

INSERT INTO umbral_regla (version_id, regla_codigo, parametro, valor, unidad)
SELECT version.id, umbral.regla_codigo, umbral.parametro, umbral.valor, umbral.unidad
FROM version_reglas AS version
CROSS JOIN (VALUES
    ('RN-01', 'diferencia_avance', 3, 'puntos'),
    ('RN-01', 'separacion_max_reportes', 30, 'dias'),
    ('RN-02', 'retroceso_avance', 0.1, 'puntos'),
    ('RN-03', 'diferencia_pago_avance', 20, 'puntos'),
    ('RN-03', 'dias_sin_avance', 90, 'dias'),
    ('RN-04', 'tope_adiciones', 0.50, 'proporcion'),
    ('RN-05', 'dias_antes_del_fin', 10, 'dias'),
    ('RN-05', 'prorrogas_sobre_plazo_inicial', 1.0, 'proporcion')
) AS umbral (regla_codigo, parametro, valor, unidad)
WHERE version.nombre = '2026.1-provisional';

INSERT INTO banda_riesgo (version_id, codigo, prob_min)
SELECT version.id, banda.codigo, banda.prob_min
FROM version_reglas AS version
CROSS JOIN (VALUES ('bajo', 0.00), ('medio', 0.30), ('alto', 0.60)) AS banda (codigo, prob_min)
WHERE version.nombre = '2026.1-provisional';

INSERT INTO salario_minimo (anio, valor, decreto) VALUES
    (2022, 1000000.00, 'Decreto 1724 de 2021'),
    (2023, 1160000.00, 'Decreto 2613 de 2022'),
    (2024, 1300000.00, 'Decreto 2292 de 2023'),
    (2025, 1423500.00, 'Decreto 1572 de 2024'),
    (2026, 1750905.00, 'Decretos 1469 de 2025 y 0159 de 2026');
