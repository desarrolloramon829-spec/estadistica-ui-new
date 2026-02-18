-- Agregar columnas faltantes a la tabla hechos_qgis
ALTER TABLE hechos_qgis
ADD COLUMN descripcion_vehiculos TEXT AFTER vehiculos_utilizados,
ADD COLUMN detalle_arma TEXT AFTER arma_utilizada,
ADD COLUMN edad_denunciante VARCHAR(50) AFTER dni_denunciante,
ADD COLUMN jurisdiccion_allanamiento VARCHAR(100) AFTER id_allanamiento,
ADD COLUMN dependencia_allanamiento VARCHAR(150) AFTER jurisdiccion_allanamiento,
ADD COLUMN detalle_lugar_allanamiento VARCHAR(255) AFTER direccion_allanamiento,
ADD COLUMN descripcion_allanamiento TEXT AFTER detalle_lugar_allanamiento;