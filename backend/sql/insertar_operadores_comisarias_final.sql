-- Insertar operadores
INSERT INTO operadores (nombre_completo, numero_orden) VALUES
('VALLEJO JESUS', 1),
('ACOSTA FABIAN', 2),
('TRINAJSTIC MANUEL', 3),
('RODRIGUEZ ELIO', 4),
('JEREZ DANIELA', 5),
('SALAS ZULEMA', 6),
('RUIZ NELSON', 7),
('LUCAS ANGEL', 8),
('RUIZ LUCIANA', 9),
('VIZCARRA CAMILA', 10),
('OSORES LEONARDO', 11),
('ARDILES ADRIANO', 12),
('BASCARY GABRIEL', 13),
('IBARRA PABLO', 14),
('FANJUL LAUTARO', 15),
('LESCANO OSCAR', 16),
('GALVAN AGUSTIN', 17),
('BOFFA ROCIO', 18),
('BOFFA EMILSE', 19),
('LEZCANO MATIAS', 20),
('SANCHEZ FLAVIO', 21),
('AGÜERO NAHUEL', 22),
('HEREDIA MICAELA', 23),
('GALVAN BRISA', 24),
('TREJO FRANCISCO', 25),
('GALINDEZ VALENTINA', 26),
('VIZCARRA LAUTARO', 27);

-- Asignar comisarías a operadores usando nombres exactos

-- Operador 1: VALLEJO JESUS
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 1, id FROM comisarias WHERE nombre = 'Comisaria 15'
UNION ALL SELECT 1, id FROM comisarias WHERE nombre = 'Cria. Santa Rosa de Leales'
UNION ALL SELECT 1, id FROM comisarias WHERE nombre = 'Cria. Esquina';

-- Operador 2: ACOSTA FABIAN
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 2, id FROM comisarias WHERE nombre = 'Cria. Delfin Gallo'
UNION ALL SELECT 2, id FROM comisarias WHERE nombre = 'Cria. La Cocha';

-- Operador 3: TRINAJSTIC MANUEL
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 3, id FROM comisarias WHERE nombre = 'Cria. Villa de Leales'
UNION ALL SELECT 3, id FROM comisarias WHERE nombre = 'Cria. Agua Dulce'
UNION ALL SELECT 3, id FROM comisarias WHERE nombre = 'Cria. Tafi del Valle'
UNION ALL SELECT 3, id FROM comisarias WHERE nombre = 'Cria. El Mollar'
UNION ALL SELECT 3, id FROM comisarias WHERE nombre = 'Cria. Lomas de Tafi';

-- Operador 4: RODRIGUEZ ELIO
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 4, id FROM comisarias WHERE nombre = 'Cria. León Rouges'
UNION ALL SELECT 4, id FROM comisarias WHERE nombre = 'Cria. La Florida';

-- Operador 5: JEREZ DANIELA
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 5, id FROM comisarias WHERE nombre = 'Comisaria 7'
UNION ALL SELECT 5, id FROM comisarias WHERE nombre = 'Cria. Villa Obrera'
UNION ALL SELECT 5, id FROM comisarias WHERE nombre = 'Cria. Ingenio Leales'
UNION ALL SELECT 5, id FROM comisarias WHERE nombre = 'Cria. 7 de Abril'
UNION ALL SELECT 5, id FROM comisarias WHERE nombre = 'Cria. Rumi Punco';

-- Operador 6: SALAS ZULEMA
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 6, id FROM comisarias WHERE nombre = 'Comisaria 11'
UNION ALL SELECT 6, id FROM comisarias WHERE nombre = 'Cria. Tafi Viejo'
UNION ALL SELECT 6, id FROM comisarias WHERE nombre = 'Cria. Los Sueldos'
UNION ALL SELECT 6, id FROM comisarias WHERE nombre = 'Cria. Lamadrid'
UNION ALL SELECT 6, id FROM comisarias WHERE nombre = 'Cria. Burruyacu';

-- Operador 7: RUIZ NELSON
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 7, id FROM comisarias WHERE nombre = 'Comisaria 5'
UNION ALL SELECT 7, id FROM comisarias WHERE nombre = 'Cria. Aguilares'
UNION ALL SELECT 7, id FROM comisarias WHERE nombre = 'Cria. Amaicha del Valle'
UNION ALL SELECT 7, id FROM comisarias WHERE nombre = 'Cria. Simoca'
UNION ALL SELECT 7, id FROM comisarias WHERE nombre = 'Cria. Escaba';

-- Operador 8: LUCAS ANGEL
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 8, id FROM comisarias WHERE nombre = 'Cria. San Pedro de Colalao'
UNION ALL SELECT 8, id FROM comisarias WHERE nombre = 'Cria. Pozo del Alto';

-- Operador 9: RUIZ LUCIANA
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 9, id FROM comisarias WHERE nombre = 'Comisaria 2'
UNION ALL SELECT 9, id FROM comisarias WHERE nombre = 'Cria. San Andres'
UNION ALL SELECT 9, id FROM comisarias WHERE nombre = 'Cria. El Chañar'
UNION ALL SELECT 9, id FROM comisarias WHERE nombre = 'Cria. Villa Quinteros'
UNION ALL SELECT 9, id FROM comisarias WHERE nombre = 'Cria. Taco Ralo';

-- Operador 10: VIZCARRA CAMILA
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 10, id FROM comisarias WHERE nombre = 'Cria. Villa P. Monti'
UNION ALL SELECT 10, id FROM comisarias WHERE nombre = 'Cria. Lules'
UNION ALL SELECT 10, id FROM comisarias WHERE nombre = 'Cria. La Reducción'
UNION ALL SELECT 10, id FROM comisarias WHERE nombre = 'Cria. V. Nougues'
UNION ALL SELECT 10, id FROM comisarias WHERE nombre = 'Cria. San Ignacio';

-- Operador 11: OSORES LEONARDO
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 11, id FROM comisarias WHERE nombre = 'Cria. El Colmenar'
UNION ALL SELECT 11, id FROM comisarias WHERE nombre = 'Cria. El Corte';

-- Operador 12: ARDILES ADRIANO
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 12, id FROM comisarias WHERE nombre = 'Comisaria 12'
UNION ALL SELECT 12, id FROM comisarias WHERE nombre = 'Cria. Mancopa'
UNION ALL SELECT 12, id FROM comisarias WHERE nombre = 'Cria. Los Gomez';

-- Operador 13: BASCARY GABRIEL
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 13, id FROM comisarias WHERE nombre = 'Cria. Graneros'
UNION ALL SELECT 13, id FROM comisarias WHERE nombre = 'Cria. Atahona';

-- Operador 14: IBARRA PABLO
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 14, id FROM comisarias WHERE nombre = 'Cria. Los Puestos'
UNION ALL SELECT 14, id FROM comisarias WHERE nombre = 'Cria. Chilcas'
UNION ALL SELECT 14, id FROM comisarias WHERE nombre = 'Cria. Alderetes'
UNION ALL SELECT 14, id FROM comisarias WHERE nombre = 'Cria. Lastenia'
UNION ALL SELECT 14, id FROM comisarias WHERE nombre = 'Cria. Monteagudo'
UNION ALL SELECT 14, id FROM comisarias WHERE nombre = 'Sub. Cria. Alto Verde';

-- Operador 15: FANJUL LAUTARO
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 15, id FROM comisarias WHERE nombre = 'Comisaria 13'
UNION ALL SELECT 15, id FROM comisarias WHERE nombre = 'Cria. Los Pocitos'
UNION ALL SELECT 15, id FROM comisarias WHERE nombre = 'Cria. Raco'
UNION ALL SELECT 15, id FROM comisarias WHERE nombre = 'Cria. Acheral'
UNION ALL SELECT 15, id FROM comisarias WHERE nombre = 'Cria. Chuscha'
UNION ALL SELECT 15, id FROM comisarias WHERE nombre = 'Cria. Alpachiri';

-- Operador 16: LESCANO OSCAR
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 16, id FROM comisarias WHERE nombre = 'Comisaria 4'
UNION ALL SELECT 16, id FROM comisarias WHERE nombre = 'Cria. Los Ralos'
UNION ALL SELECT 16, id FROM comisarias WHERE nombre = 'Cria. Río Seco'
UNION ALL SELECT 16, id FROM comisarias WHERE nombre = 'Cria. Los Sarmientos'
UNION ALL SELECT 16, id FROM comisarias WHERE nombre = 'Cria. Los Bulacios';

-- Operador 17: GALVAN AGUSTIN
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 17, id FROM comisarias WHERE nombre = 'Cria. Yerba Buena'
UNION ALL SELECT 17, id FROM comisarias WHERE nombre = 'Cria. El Naranjo'
UNION ALL SELECT 17, id FROM comisarias WHERE nombre = 'Cria. Las Cejas'
UNION ALL SELECT 17, id FROM comisarias WHERE nombre = 'Cria. Garmendia'
UNION ALL SELECT 17, id FROM comisarias WHERE nombre = 'Cria. Rio Colorado'
UNION ALL SELECT 17, id FROM comisarias WHERE nombre = 'Cria. La Invernada';

-- Operador 18: BOFFA ROCIO
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 18, id FROM comisarias WHERE nombre = 'Comisaria 6'
UNION ALL SELECT 18, id FROM comisarias WHERE nombre = 'Sub Cria. de Tapia'
UNION ALL SELECT 18, id FROM comisarias WHERE nombre = 'Cria. El Mojon'
UNION ALL SELECT 18, id FROM comisarias WHERE nombre = 'Cria. J. B. Alberdi'
UNION ALL SELECT 18, id FROM comisarias WHERE nombre = 'Cria. Villa Belgrano'
UNION ALL SELECT 18, id FROM comisarias WHERE nombre = 'Cria. Los Nogales'
UNION ALL SELECT 18, id FROM comisarias WHERE nombre = 'Cria. Tte. Berdina';

-- Operador 19: BOFFA EMILSE
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 19, id FROM comisarias WHERE nombre = 'Comisaria 10'
UNION ALL SELECT 19, id FROM comisarias WHERE nombre = 'Cria. Villa Carmela'
UNION ALL SELECT 19, id FROM comisarias WHERE nombre = 'Cria. San José'
UNION ALL SELECT 19, id FROM comisarias WHERE nombre = 'Cria. El Timbo'
UNION ALL SELECT 19, id FROM comisarias WHERE nombre = 'Cria. Arcadia'
UNION ALL SELECT 19, id FROM comisarias WHERE nombre = 'Cria. Capitán Cáceres'
UNION ALL SELECT 19, id FROM comisarias WHERE nombre = 'Cria. Los Sosa y Soldado Maldonado';

-- Operador 20: LEZCANO MATIAS
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 20, id FROM comisarias WHERE nombre = 'Cria. Villa de Leales'
UNION ALL SELECT 20, id FROM comisarias WHERE nombre = 'Cria. Vipos'
UNION ALL SELECT 20, id FROM comisarias WHERE nombre = 'Cria. V. Mariano Moreno'
UNION ALL SELECT 20, id FROM comisarias WHERE nombre = 'Cria. Quilmes'
UNION ALL SELECT 20, id FROM comisarias WHERE nombre = 'Cria. Estacion Araoz';

-- Operador 21: SANCHEZ FLAVIO
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 21, id FROM comisarias WHERE nombre = 'Cria. Marti Coll'
UNION ALL SELECT 21, id FROM comisarias WHERE nombre = 'Cria. de Trancas'
UNION ALL SELECT 21, id FROM comisarias WHERE nombre = 'Cria. Choromoro'
UNION ALL SELECT 21, id FROM comisarias WHERE nombre = 'Cria. Famailla'
UNION ALL SELECT 21, id FROM comisarias WHERE nombre = 'Cria. Colombres'
UNION ALL SELECT 21, id FROM comisarias WHERE nombre = 'Cria. Colalao del Valle';

-- Operador 22: AGÜERO NAHUEL
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 22, id FROM comisarias WHERE nombre = 'Comisaria 14'
UNION ALL SELECT 22, id FROM comisarias WHERE nombre = 'Cria. El Manantial'
UNION ALL SELECT 22, id FROM comisarias WHERE nombre = 'Cria. San Pablo'
UNION ALL SELECT 22, id FROM comisarias WHERE nombre = 'Cria. Arboles Grandes'
UNION ALL SELECT 22, id FROM comisarias WHERE nombre = 'Cria. Santa Lucía'
UNION ALL SELECT 22, id FROM comisarias WHERE nombre = 'Cria. Villa B. Araoz';

-- Operador 23: HEREDIA MICAELA
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 23, id FROM comisarias WHERE nombre = 'Comisaria 1'
UNION ALL SELECT 23, id FROM comisarias WHERE nombre = 'Cria. El Bracho'
UNION ALL SELECT 23, id FROM comisarias WHERE nombre = 'Cria. Medinas'
UNION ALL SELECT 23, id FROM comisarias WHERE nombre = 'Cria. La Ramada';

-- Operador 24: GALVAN BRISA
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 24, id FROM comisarias WHERE nombre = 'Comisaria 3'
UNION ALL SELECT 24, id FROM comisarias WHERE nombre = 'Cria. de Concepción'
UNION ALL SELECT 24, id FROM comisarias WHERE nombre = 'Cria. Villa Chicligasta'
UNION ALL SELECT 24, id FROM comisarias WHERE nombre = 'Cria. Romera Pozo'
UNION ALL SELECT 24, id FROM comisarias WHERE nombre = 'Cria. Los Herrera'
UNION ALL SELECT 24, id FROM comisarias WHERE nombre = 'Cria. Piedrabuena'
UNION ALL SELECT 24, id FROM comisarias WHERE nombre = 'Sub. Cria. El Polear';

-- Operador 25: TREJO FRANCISCO
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 25, id FROM comisarias WHERE nombre = 'Comisaria 8'
UNION ALL SELECT 25, id FROM comisarias WHERE nombre = 'Cria. San Javier'
UNION ALL SELECT 25, id FROM comisarias WHERE nombre = 'Cria. Ranchillos'
UNION ALL SELECT 25, id FROM comisarias WHERE nombre = 'Cria. Sta. Ana'
UNION ALL SELECT 25, id FROM comisarias WHERE nombre = 'Cria. Guemes'
UNION ALL SELECT 25, id FROM comisarias WHERE nombre = 'Cria. La Trinidad'
UNION ALL SELECT 25, id FROM comisarias WHERE nombre = 'Cria. Sargento Moya';

-- Operador 26: GALINDEZ VALENTINA
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 26, id FROM comisarias WHERE nombre = 'Cria. Banda del Rio Sali'
UNION ALL SELECT 26, id FROM comisarias WHERE nombre = 'Cria. Monteros'
UNION ALL SELECT 26, id FROM comisarias WHERE nombre = 'Cria. El Cajon'
UNION ALL SELECT 26, id FROM comisarias WHERE nombre = 'Cria. Los Aguirre'
UNION ALL SELECT 26, id FROM comisarias WHERE nombre = 'Cria. El Cadillal'
UNION ALL SELECT 26, id FROM comisarias WHERE nombre = 'Cria. Las Talitas'
UNION ALL SELECT 26, id FROM comisarias WHERE nombre = 'Cria. Huasa Pampa';

-- Operador 27: VIZCARRA LAUTARO
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 27, id FROM comisarias WHERE nombre = 'Comisaria 9'
UNION ALL SELECT 27, id FROM comisarias WHERE nombre = 'Cria. Bella Vista'
UNION ALL SELECT 27, id FROM comisarias WHERE nombre = 'Cria. Campo El Quimil'
UNION ALL SELECT 27, id FROM comisarias WHERE nombre = 'Cria. El Puestito'
UNION ALL SELECT 27, id FROM comisarias WHERE nombre = 'Cria. Amberes'
UNION ALL SELECT 27, id FROM comisarias WHERE nombre = 'Cria. Sta. Cruz';
