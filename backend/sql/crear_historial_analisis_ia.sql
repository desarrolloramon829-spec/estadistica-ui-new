-- Script para crear tabla de historial de análisis IA
-- Ejecutar este script en la base de datos MySQL

-- Crear tabla para historial de análisis con IA
CREATE TABLE IF NOT EXISTS historial_analisis_ia (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_comisaria INT NOT NULL,
    fecha_analisis DATETIME DEFAULT CURRENT_TIMESTAMP,
    periodo_desde DATE NOT NULL,
    periodo_hasta DATE NOT NULL,
    analisis LONGTEXT NOT NULL,
    datos_estadisticos JSON,
    FOREIGN KEY (id_comisaria) REFERENCES comisarias(id)
);

-- Crear índice para búsquedas eficientes (solo si no existe)
-- Nota: En MySQL versiones antiguas, puede que necesites ejecutar esto manualmente si falla
-- CREATE INDEX idx_historial_comisaria_fecha ON historial_analisis_ia(id_comisaria, fecha_analisis);

-- Verificar que la tabla se creó correctamente
SELECT 'Tabla historial_analisis_ia creada exitosamente' as mensaje;