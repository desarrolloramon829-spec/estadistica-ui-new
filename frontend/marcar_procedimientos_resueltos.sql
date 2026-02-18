-- Script para marcar automáticamente como "SI" todos los procedimientos
-- Un registro es procedimiento si tiene A-, EXCEL, MEMORANDUM o IMG.A en sumario o allanamiento

UPDATE hechos_qgis 
SET hecho_resuelto = 'SI'
WHERE (hecho_resuelto IS NULL OR hecho_resuelto = '' OR hecho_resuelto = 'NO')
AND (
    -- Procedimiento en sumario
    UPPER(nro_imagen_sumario) LIKE 'A-%' 
    OR UPPER(nro_imagen_sumario) LIKE 'EXCEL%' 
    OR UPPER(nro_imagen_sumario) LIKE 'MEMORANDUM%' 
    OR UPPER(nro_imagen_sumario) LIKE 'IMG.A%'
    OR 
    -- Procedimiento en allanamiento
    UPPER(id_allanamiento) LIKE 'A-%' 
    OR UPPER(id_allanamiento) LIKE 'EXCEL%' 
    OR UPPER(id_allanamiento) LIKE 'MEMORANDUM%' 
    OR UPPER(id_allanamiento) LIKE 'IMG.A%'
);

-- Mostrar cuántos registros fueron actualizados
SELECT ROW_COUNT() as registros_actualizados;
