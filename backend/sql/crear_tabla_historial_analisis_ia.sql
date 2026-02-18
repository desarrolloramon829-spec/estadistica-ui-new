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

-- Crear índice para búsquedas eficientes
CREATE INDEX idx_historial_comisaria_fecha ON historial_analisis_ia(id_comisaria, fecha_analisis);