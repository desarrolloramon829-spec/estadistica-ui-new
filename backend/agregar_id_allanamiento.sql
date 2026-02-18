-- =========================================
-- AGREGAR COLUMNA ID_ALLANAMIENTO
-- =========================================

USE sidi;

-- Agregar columna id_allanamiento a la tabla hechos_qgis
ALTER TABLE hechos_qgis
ADD COLUMN id_allanamiento VARCHAR(100) NULL AFTER hecho_resuelto;

-- Agregar comentario a la columna
ALTER TABLE hechos_qgis
MODIFY COLUMN id_allanamiento VARCHAR(100) NULL COMMENT 'Identificador único del allanamiento';

-- Agregar índice para mejorar rendimiento de consultas por id_allanamiento
CREATE INDEX idx_id_allanamiento ON hechos_qgis(id_allanamiento);