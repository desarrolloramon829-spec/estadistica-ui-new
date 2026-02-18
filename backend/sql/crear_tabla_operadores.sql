-- Tabla de operadores
CREATE TABLE operadores (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre_completo VARCHAR(255) NOT NULL,
    numero_orden INT,
    activo TINYINT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de relación operador-comisaría
CREATE TABLE operador_comisaria (
    id INT PRIMARY KEY AUTO_INCREMENT,
    id_operador INT NOT NULL,
    id_comisaria INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_operador) REFERENCES operadores(id) ON DELETE CASCADE,
    FOREIGN KEY (id_comisaria) REFERENCES comisarias(id) ON DELETE CASCADE,
    UNIQUE KEY unique_asignacion (id_operador, id_comisaria)
);
