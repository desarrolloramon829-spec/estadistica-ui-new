-- Script para detectar y eliminar duplicados de 2025 en hechos_qgis
-- Elimina duplicados dejando solo el registro más antiguo (menor ID) por sumario y fecha_registro

-- Primero, ver los duplicados (sin eliminar)
SELECT
    nro_imagen_sumario,
    fecha_registro,
    COUNT(*) AS cantidad,
    GROUP_CONCAT(id ORDER BY id) AS ids_duplicados,
    MIN(id) AS id_a_conservar
FROM hechos_qgis
WHERE YEAR(fecha_registro) = 2025
  AND nro_imagen_sumario IS NOT NULL AND nro_imagen_sumario != ''
GROUP BY nro_imagen_sumario, fecha_registro
HAVING COUNT(*) > 1
ORDER BY nro_imagen_sumario, fecha_registro;

-- Para eliminar los duplicados (descomenta y ejecuta con cuidado):
-- DELETE h FROM hechos_qgis h
-- INNER JOIN (
--     SELECT
--         nro_imagen_sumario,
--         fecha_registro,
--         MIN(id) AS id_min
--     FROM hechos_qgis
--     WHERE YEAR(fecha_registro) = 2025
--       AND nro_imagen_sumario IS NOT NULL AND nro_imagen_sumario != ''
--     GROUP BY nro_imagen_sumario, fecha_registro
--     HAVING COUNT(*) > 1
-- ) dup ON h.nro_imagen_sumario = dup.nro_imagen_sumario
--         AND h.fecha_registro = dup.fecha_registro
--         AND h.id > dup.id_min;

-- Verificación: contar registros después de eliminar
-- SELECT COUNT(*) FROM hechos_qgis WHERE YEAR(fecha_registro) = 2025;