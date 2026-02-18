-- Agregar campo fecha_delito_date tipo DATE
ALTER TABLE hechos_qgis 
ADD COLUMN fecha_delito_date DATE NULL AFTER fecha_delito;

-- Crear índice para mejorar performance en filtros por fecha
CREATE INDEX idx_fecha_delito_date ON hechos_qgis(fecha_delito_date);
