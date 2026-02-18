USE estadistica_delitos;

-- Truncate para eliminar todos los datos y reiniciar
TRUNCATE TABLE hechos_qgis;

-- Verificar que la tabla esté vacía
SELECT COUNT(*) as total_registros FROM hechos_qgis;

-- Mostrar estructura para confirmar
DESCRIBE hechos_qgis;