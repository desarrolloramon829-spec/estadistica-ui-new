-- Agregar campos de coordenadas a la tabla hechos_qgis
ALTER TABLE hechos_qgis
ADD COLUMN coord_x DECIMAL(10, 6) NULL AFTER reseña_hecho,
ADD COLUMN coord_y DECIMAL(10, 6) NULL AFTER coord_x;

-- Crear índice espacial para búsquedas más rápidas
CREATE INDEX idx_coordenadas ON hechos_qgis(coord_x, coord_y);

-- Mostrar cambios
DESCRIBE hechos_qgis;
