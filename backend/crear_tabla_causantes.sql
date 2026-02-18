-- Crear tabla causantes para relación uno-a-muchos con hechos_qgis
CREATE TABLE causantes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_hecho INT NOT NULL,
    mencionado VARCHAR(255),
    alias_causante VARCHAR(100),
    sexo_causante VARCHAR(100),
    edad_causante VARCHAR(50),
    dni_causante VARCHAR(100),
    domicilio_causante VARCHAR(255),
    descripcion_causante TEXT,
    nombre_causante VARCHAR(150),
    FOREIGN KEY (id_hecho) REFERENCES hechos_qgis(id) ON DELETE CASCADE,
    INDEX idx_id_hecho (id_hecho),
    INDEX idx_dni_causante (dni_causante)
);

-- Migrar datos existentes de la tabla hechos_qgis a causantes (opcional, ejecutar solo si hay datos)
-- INSERT INTO causantes (id_hecho, mencionado, alias_causante, sexo_causante, edad_causante, dni_causante, domicilio_causante, descripcion_causante, nombre_causante)
-- SELECT id, mencionado, alias_causante, sexo_causante, edad_causante, dni_causante, domicilio_causante, descripcion_causante, nombre_causante
-- FROM hechos_qgis
-- WHERE mencionado IS NOT NULL OR alias_causante IS NOT NULL OR nombre_causante IS NOT NULL;

-- Después de migrar, puedes eliminar las columnas de causante de hechos_qgis si deseas (opcional)
-- ALTER TABLE hechos_qgis DROP COLUMN mencionado, DROP COLUMN alias_causante, DROP COLUMN sexo_causante, DROP COLUMN edad_causante, DROP COLUMN dni_causante, DROP COLUMN domicilio_causante, DROP COLUMN descripcion_causante, DROP COLUMN nombre_causante;