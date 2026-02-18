-- Consulta para ver registros duplicados por número de sumario en hechos_qgis
-- Muestra los sumarios que aparecen más de una vez, ordenados por cantidad descendente

SELECT
    nro_imagen_sumario,
    COUNT(*) AS cantidad_registros,
    GROUP_CONCAT(id ORDER BY id) AS ids_registros,
    GROUP_CONCAT(fecha_registro ORDER BY fecha_registro) AS fechas_registro
FROM hechos_qgis
WHERE nro_imagen_sumario IS NOT NULL AND nro_imagen_sumario != '' AND YEAR(fecha_registro) = 2026
GROUP BY nro_imagen_sumario
HAVING COUNT(*) > 1
ORDER BY cantidad_registros DESC, nro_imagen_sumario;

-- Para ver todos los registros de un sumario específico, reemplaza 'TU_SUMARIO' con el número:
-- SELECT * FROM hechos_qgis WHERE nro_imagen_sumario = 'TU_SUMARIO' ORDER BY fecha_registro DESC;