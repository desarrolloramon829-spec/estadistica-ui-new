-- Verificación y corrección para notificaciones duplicadas
-- EJECUTAR ESTO EN MySQL si los hechos siguen apareciendo duplicados

-- 1️⃣ VERIFICAR si la columna existe
-- Si no aparece "notificacion_leida", ejecutar el siguiente bloque:

-- 2️⃣ CREAR la columna si no existe
ALTER TABLE hechos_qgis 
ADD COLUMN notificacion_leida DATETIME DEFAULT NULL 
COMMENT 'Fecha/hora cuando se notificó. NULL = aún no notificado'
IF NOT EXISTS;

-- Como IF NOT EXISTS no funciona en ALTER, usa esto en su lugar:
-- (Si falla, significa que ya existe, es normal)
ALTER TABLE hechos_qgis 
ADD COLUMN notificacion_leida DATETIME DEFAULT NULL;

-- 3️⃣ Si ejecutaste el SQL anterior, TODOS los hechos quedarán con NULL
-- Por lo que debes marcar los EXISTENTES como ya notificados:
UPDATE hechos_qgis 
SET notificacion_leida = NOW() 
WHERE notificacion_leida IS NULL 
AND id NOT IN (
    -- Reemplaza esto con los IDs de los hechos nuevos que quieres notificar
    -- O simplemente ejecuta esto para marcar todos como notificados:
);

-- 4️⃣ CREAR la tabla de auditoría si no existe:
CREATE TABLE IF NOT EXISTS hechos_notificaciones_leidas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_hecho INT NOT NULL,
    usuario VARCHAR(255),
    fecha_lectura TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_visto_mapa TIMESTAMP NULL,
    FOREIGN KEY (id_hecho) REFERENCES hechos_qgis(id),
    KEY idx_id_hecho (id_hecho),
    KEY idx_fecha (fecha_lectura)
);

-- 5️⃣ CREAR el índice si no existe:
CREATE INDEX idx_notificacion_leida ON hechos_qgis(notificacion_leida);

-- 6️⃣ VERIFICAR que la columna existe y tiene datos:
SELECT 
    COUNT(*) as total_hechos,
    COUNT(CASE WHEN notificacion_leida IS NULL THEN 1 END) as sin_notificar,
    COUNT(CASE WHEN notificacion_leida IS NOT NULL THEN 1 END) as ya_notificados
FROM hechos_qgis;

-- Resultado esperado:
-- - sin_notificar = 0 (todos marcados como notificados)
-- - Nuevos hechos que se carguen tendrán sin_notificar = 1
