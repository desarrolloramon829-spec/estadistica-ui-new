-- Agregar columna para estado de notificación leída
-- Esto permite diferenciar hechos nuevos (NULL) de los ya vistos (leído)

ALTER TABLE hechos_qgis 
ADD COLUMN notificacion_leida DATETIME DEFAULT NULL 
COMMENT 'Fecha/hora cuando se marcó como leído en notificaciones. NULL = nuevo hecho no visto';

-- ⚠️ IMPORTANTE: Marcar todos los hechos EXISTENTES como ya leídos
-- Así solo los NUEVOS hechos (que se carguen después) aparecerán en notificaciones
UPDATE hechos_qgis 
SET notificacion_leida = NOW() 
WHERE notificacion_leida IS NULL;

-- Agregar índice para búsquedas rápidas de hechos sin leer
CREATE INDEX idx_notificacion_leida ON hechos_qgis(notificacion_leida);

-- Crear tabla de auditoría para hechos vistos (opcional, para historial)
CREATE TABLE IF NOT EXISTS hechos_notificaciones_leidas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_hecho INT NOT NULL,
    usuario VARCHAR(255),
    fecha_lectura TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_visto_mapa TIMESTAMP NULL COMMENT 'Cuando hizo click en la notificación',
    FOREIGN KEY (id_hecho) REFERENCES hechos_qgis(id),
    KEY idx_id_hecho (id_hecho),
    KEY idx_fecha (fecha_lectura)
);

-- Crear tabla de auditoría para hechos vistos (opcional, para historial)
CREATE TABLE IF NOT EXISTS hechos_notificaciones_leidas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_hecho INT NOT NULL,
    usuario VARCHAR(255),
    fecha_lectura TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_visto_mapa TIMESTAMP NULL COMMENT 'Cuando hizo click en la notificación',
    FOREIGN KEY (id_hecho) REFERENCES hechos_qgis(id),
    KEY idx_id_hecho (id_hecho),
    KEY idx_fecha (fecha_lectura)
);
