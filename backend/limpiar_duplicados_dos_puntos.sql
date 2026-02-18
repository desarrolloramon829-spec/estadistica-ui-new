-- Marcar como inactivos los registros que tienen : al inicio (son duplicados)
UPDATE hechos_qgis 
SET activo_en_dbf = 0 
WHERE nro_imagen_sumario LIKE ': %' 
   OR id_allanamiento LIKE ': %';

-- Ver cuántos registros se afectaron
SELECT COUNT(*) as registros_marcados_inactivos
FROM hechos_qgis 
WHERE activo_en_dbf = 0 
  AND (nro_imagen_sumario LIKE ': %' OR id_allanamiento LIKE ': %');
