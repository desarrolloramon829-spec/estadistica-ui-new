-- Insertar operadores y sus comisarías
-- Primero insertamos los operadores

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

-- Asignar comisarías a operadores usando nombres exactos de la base de datos

-- Asignar comisarías a operadores
-- Operador 1: VALLEJO JESUS
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 1, id FROM comisarias WHERE nombre LIKE '%15%' AND unidad_regional = 'Capital'
UNION ALL
SELECT 1, id FROM comisarias WHERE nombre LIKE '%SANTA ROSA%LEALES%'
UNION ALL
SELECT 1, id FROM comisarias WHERE nombre LIKE '%ESQUINA%';

-- Operador 2: ACOSTA FABIAN
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 2, id FROM comisarias WHERE nombre LIKE '%DELFIN GALLO%'
UNION ALL
SELECT 2, id FROM comisarias WHERE nombre LIKE '%LA COCHA%';

-- Operador 3: TRINAJSTIC MANUEL
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 3, id FROM comisarias WHERE nombre LIKE '%VILLA LEALES%'
UNION ALL
SELECT 3, id FROM comisarias WHERE nombre LIKE '%AGUA DULCE%'
UNION ALL
SELECT 3, id FROM comisarias WHERE nombre LIKE '%TAFI DEL VALLE%'
UNION ALL
SELECT 3, id FROM comisarias WHERE nombre LIKE '%EL MOLLAR%'
UNION ALL
SELECT 3, id FROM comisarias WHERE nombre LIKE '%LOMAS DE TAFI%';

-- Operador 4: RODRIGUEZ ELIO
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 4, id FROM comisarias WHERE nombre LIKE '%LEON ROUGES%'
UNION ALL
SELECT 4, id FROM comisarias WHERE nombre LIKE '%LA FLORIDA%';

-- Operador 5: JEREZ DANIELA
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 5, id FROM comisarias WHERE nombre LIKE '%7%' AND unidad_regional = 'Capital' AND nombre NOT LIKE '%ABRIL%'
UNION ALL
SELECT 5, id FROM comisarias WHERE nombre LIKE '%VILLA OBRERA%'
UNION ALL
SELECT 5, id FROM comisarias WHERE nombre LIKE '%INGENIO%LEALES%'
UNION ALL
SELECT 5, id FROM comisarias WHERE nombre LIKE '%7 DE ABRIL%'
UNION ALL
SELECT 5, id FROM comisarias WHERE nombre LIKE '%RUMI PUNCO%';

-- Operador 6: SALAS ZULEMA
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 6, id FROM comisarias WHERE nombre LIKE '%11%' AND unidad_regional = 'Capital'
UNION ALL
SELECT 6, id FROM comisarias WHERE nombre LIKE '%TAFI VIEJO%CENTRO%'
UNION ALL
SELECT 6, id FROM comisarias WHERE nombre LIKE '%LOS SUELDOS%'
UNION ALL
SELECT 6, id FROM comisarias WHERE nombre LIKE '%LAMADRID%'
UNION ALL
SELECT 6, id FROM comisarias WHERE nombre LIKE '%BURRUYACU%';

-- Operador 7: RUIZ NELSON
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 7, id FROM comisarias WHERE nombre LIKE '%5%' AND unidad_regional = 'Capital'
UNION ALL
SELECT 7, id FROM comisarias WHERE nombre LIKE '%AGUILARES%'
UNION ALL
SELECT 7, id FROM comisarias WHERE nombre LIKE '%AMAICHA%VALLE%'
UNION ALL
SELECT 7, id FROM comisarias WHERE nombre LIKE '%SIMOCA%'
UNION ALL
SELECT 7, id FROM comisarias WHERE nombre LIKE '%ESCABA%';

-- Operador 8: LUCAS ANGEL
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 8, id FROM comisarias WHERE nombre LIKE '%SAN PEDRO%'
UNION ALL
SELECT 8, id FROM comisarias WHERE nombre LIKE '%POZO DEL ALTO%';

-- Operador 9: RUIZ LUCIANA
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 9, id FROM comisarias WHERE nombre LIKE '%2%' AND unidad_regional = 'Capital'
UNION ALL
SELECT 9, id FROM comisarias WHERE nombre LIKE '%SAN ANDRES%'
UNION ALL
SELECT 9, id FROM comisarias WHERE nombre LIKE '%EL CHAÑAR%'
UNION ALL
SELECT 9, id FROM comisarias WHERE nombre LIKE '%VILLA QUINTEROS%'
UNION ALL
SELECT 9, id FROM comisarias WHERE nombre LIKE '%TACO RALO%';

-- Operador 10: VIZCARRA CAMILA
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 10, id FROM comisarias WHERE nombre LIKE '%VILLA PADRE MONTI%'
UNION ALL
SELECT 10, id FROM comisarias WHERE nombre LIKE '%LULES%'
UNION ALL
SELECT 10, id FROM comisarias WHERE nombre LIKE '%LA REDUCCION%'
UNION ALL
SELECT 10, id FROM comisarias WHERE nombre LIKE '%VILLA NOUGUES%'
UNION ALL
SELECT 10, id FROM comisarias WHERE nombre LIKE '%SAN IGNACIO%';

-- Operador 11: OSORES LEONARDO
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 11, id FROM comisarias WHERE nombre LIKE '%EL COLMENAR%'
UNION ALL
SELECT 11, id FROM comisarias WHERE nombre LIKE '%EL CORTE%';

-- Operador 12: ARDILES ADRIANO
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 12, id FROM comisarias WHERE nombre LIKE '%12%' AND unidad_regional = 'Capital'
UNION ALL
SELECT 12, id FROM comisarias WHERE nombre LIKE '%MANCOPA%'
UNION ALL
SELECT 12, id FROM comisarias WHERE nombre LIKE '%LOS GOMEZ%';

-- Operador 13: BASCARY GABRIEL
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 13, id FROM comisarias WHERE nombre LIKE '%GRANEROS%'
UNION ALL
SELECT 13, id FROM comisarias WHERE nombre LIKE '%ATAHONA%';

-- Operador 14: IBARRA PABLO
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 14, id FROM comisarias WHERE nombre LIKE '%LOS PUESTOS%'
UNION ALL
SELECT 14, id FROM comisarias WHERE nombre LIKE '%CHILCAS%'
UNION ALL
SELECT 14, id FROM comisarias WHERE nombre LIKE '%ALDERETES%'
UNION ALL
SELECT 14, id FROM comisarias WHERE nombre LIKE '%LASTENIA%'
UNION ALL
SELECT 14, id FROM comisarias WHERE nombre LIKE '%MONTEAGUDO%'
UNION ALL
SELECT 14, id FROM comisarias WHERE nombre LIKE '%ALTO VERDE%';

-- Operador 15: FANJUL LAUTARO
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 15, id FROM comisarias WHERE nombre LIKE '%13%' AND unidad_regional = 'Capital'
UNION ALL
SELECT 15, id FROM comisarias WHERE nombre LIKE '%LOS POCITOS%'
UNION ALL
SELECT 15, id FROM comisarias WHERE nombre LIKE '%RACO%'
UNION ALL
SELECT 15, id FROM comisarias WHERE nombre LIKE '%ACHERAL%'
UNION ALL
SELECT 15, id FROM comisarias WHERE nombre LIKE '%CHUSCHA%'
UNION ALL
SELECT 15, id FROM comisarias WHERE nombre LIKE '%ALPACHIRI%';

-- Operador 16: LESCANO OSCAR
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 16, id FROM comisarias WHERE nombre LIKE '%4%' AND unidad_regional = 'Capital'
UNION ALL
SELECT 16, id FROM comisarias WHERE nombre LIKE '%LOS RALOS%'
UNION ALL
SELECT 16, id FROM comisarias WHERE nombre LIKE '%RIO SECO%'
UNION ALL
SELECT 16, id FROM comisarias WHERE nombre LIKE '%LOS SARMIENTOS%'
UNION ALL
SELECT 16, id FROM comisarias WHERE nombre LIKE '%LOS BULACIOS%';

-- Operador 17: GALVAN AGUSTIN
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 17, id FROM comisarias WHERE nombre LIKE '%YERBA BUENA%'
UNION ALL
SELECT 17, id FROM comisarias WHERE nombre LIKE '%EL NARANJO%'
UNION ALL
SELECT 17, id FROM comisarias WHERE nombre LIKE '%LAS CEJAS%'
UNION ALL
SELECT 17, id FROM comisarias WHERE nombre LIKE '%GARMENDIA%'
UNION ALL
SELECT 17, id FROM comisarias WHERE nombre LIKE '%RIO COLORADO%'
UNION ALL
SELECT 17, id FROM comisarias WHERE nombre LIKE '%LA INVERNADA%';

-- Operador 18: BOFFA ROCIO
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 18, id FROM comisarias WHERE nombre LIKE '%6%' AND unidad_regional = 'Capital'
UNION ALL
SELECT 18, id FROM comisarias WHERE nombre LIKE '%TAPIA%'
UNION ALL
SELECT 18, id FROM comisarias WHERE nombre LIKE '%EL MOJON%'
UNION ALL
SELECT 18, id FROM comisarias WHERE nombre LIKE '%ALBERDI%'
UNION ALL
SELECT 18, id FROM comisarias WHERE nombre LIKE '%VILLA BELGRANO%'
UNION ALL
SELECT 18, id FROM comisarias WHERE nombre LIKE '%LOS NOGALES%'
UNION ALL
SELECT 18, id FROM comisarias WHERE nombre LIKE '%TTE%BERDINA%';

-- Operador 19: BOFFA EMILSE
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 19, id FROM comisarias WHERE nombre LIKE '%10%' AND unidad_regional = 'Capital'
UNION ALL
SELECT 19, id FROM comisarias WHERE nombre LIKE '%VILLA CARMELA%'
UNION ALL
SELECT 19, id FROM comisarias WHERE nombre LIKE '%SAN JOSE%'
UNION ALL
SELECT 19, id FROM comisarias WHERE nombre LIKE '%EL TIMBO%'
UNION ALL
SELECT 19, id FROM comisarias WHERE nombre LIKE '%ARCADIA%'
UNION ALL
SELECT 19, id FROM comisarias WHERE nombre LIKE '%CAPITAN CACERES%'
UNION ALL
SELECT 19, id FROM comisarias WHERE nombre LIKE '%SOSA%SOLDADO%';

-- Operador 20: LEZCANO MATIAS
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 20, id FROM comisarias WHERE nombre LIKE '%VILLA LEALES%'
UNION ALL
SELECT 20, id FROM comisarias WHERE nombre LIKE '%VIPOS%'
UNION ALL
SELECT 20, id FROM comisarias WHERE nombre LIKE '%VILLA MARIANO MORENO%'
UNION ALL
SELECT 20, id FROM comisarias WHERE nombre LIKE '%QUILMES%'
UNION ALL
SELECT 20, id FROM comisarias WHERE nombre LIKE '%ESTACION ARAOZ%';

-- Operador 21: SANCHEZ FLAVIO
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 21, id FROM comisarias WHERE nombre LIKE '%MARTI COLL%'
UNION ALL
SELECT 21, id FROM comisarias WHERE nombre LIKE '%TRANCAS%'
UNION ALL
SELECT 21, id FROM comisarias WHERE nombre LIKE '%CHOROMORO%'
UNION ALL
SELECT 21, id FROM comisarias WHERE nombre LIKE '%FAMAILLA%'
UNION ALL
SELECT 21, id FROM comisarias WHERE nombre LIKE '%COLOMBRES%'
UNION ALL
SELECT 21, id FROM comisarias WHERE nombre LIKE '%COLALAO%VALLE%';

-- Operador 22: AGÜERO NAHUEL
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 22, id FROM comisarias WHERE nombre LIKE '%14%' AND unidad_regional = 'Capital'
UNION ALL
SELECT 22, id FROM comisarias WHERE nombre LIKE '%MANANTIAL%'
UNION ALL
SELECT 22, id FROM comisarias WHERE nombre LIKE '%SAN PABLO%'
UNION ALL
SELECT 22, id FROM comisarias WHERE nombre LIKE '%ARBOLES GRANDES%'
UNION ALL
SELECT 22, id FROM comisarias WHERE nombre LIKE '%SANTA LUCIA%'
UNION ALL
SELECT 22, id FROM comisarias WHERE nombre LIKE '%BENJAMIN ARAOZ%';

-- Operador 23: HEREDIA MICAELA
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 23, id FROM comisarias WHERE nombre LIKE '%1%' AND unidad_regional = 'Capital'
UNION ALL
SELECT 23, id FROM comisarias WHERE nombre LIKE '%EL BRACHO%'
UNION ALL
SELECT 23, id FROM comisarias WHERE nombre LIKE '%MEDINAS%'
UNION ALL
SELECT 23, id FROM comisarias WHERE nombre LIKE '%LA RAMADA%';

-- Operador 24: GALVAN BRISA
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 24, id FROM comisarias WHERE nombre LIKE '%3%' AND unidad_regional = 'Capital'
UNION ALL
SELECT 24, id FROM comisarias WHERE nombre LIKE '%CONCEPCION%'
UNION ALL
SELECT 24, id FROM comisarias WHERE nombre LIKE '%CHICLIGASTA%'
UNION ALL
SELECT 24, id FROM comisarias WHERE nombre LIKE '%ROMERA POZO%'
UNION ALL
SELECT 24, id FROM comisarias WHERE nombre LIKE '%LOS HERRERA%'
UNION ALL
SELECT 24, id FROM comisarias WHERE nombre LIKE '%PIEDRABUENA%'
UNION ALL
SELECT 24, id FROM comisarias WHERE nombre LIKE '%EL POLEAR%';

-- Operador 25: TREJO FRANCISCO
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 25, id FROM comisarias WHERE nombre LIKE '%8%' AND unidad_regional = 'Capital'
UNION ALL
SELECT 25, id FROM comisarias WHERE nombre LIKE '%SAN JAVIER%'
UNION ALL
SELECT 25, id FROM comisarias WHERE nombre LIKE '%RANCHILLOS%'
UNION ALL
SELECT 25, id FROM comisarias WHERE nombre LIKE '%SANTA ANA%'
UNION ALL
SELECT 25, id FROM comisarias WHERE nombre LIKE '%GÜEMES%' OR nombre LIKE '%GUEMES%'
UNION ALL
SELECT 25, id FROM comisarias WHERE nombre LIKE '%LA TRINIDAD%'
UNION ALL
SELECT 25, id FROM comisarias WHERE nombre LIKE '%SGTO%MOYA%';

-- Operador 26: GALINDEZ VALENTINA
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 26, id FROM comisarias WHERE nombre LIKE '%BANDA%RIO SALI%'
UNION ALL
SELECT 26, id FROM comisarias WHERE nombre LIKE '%MONTEROS%'
UNION ALL
SELECT 26, id FROM comisarias WHERE nombre LIKE '%EL CAJON%'
UNION ALL
SELECT 26, id FROM comisarias WHERE nombre LIKE '%LOS AGUIRRE%'
UNION ALL
SELECT 26, id FROM comisarias WHERE nombre LIKE '%EL CADILLAL%'
UNION ALL
SELECT 26, id FROM comisarias WHERE nombre LIKE '%LAS TALITAS%'
UNION ALL
SELECT 26, id FROM comisarias WHERE nombre LIKE '%HUASA PAMPA%';

-- Operador 27: VIZCARRA LAUTARO
INSERT INTO operador_comisaria (id_operador, id_comisaria)
SELECT 27, id FROM comisarias WHERE nombre LIKE '%9%' AND unidad_regional = 'Capital'
UNION ALL
SELECT 27, id FROM comisarias WHERE nombre LIKE '%BELLA VISTA%'
UNION ALL
SELECT 27, id FROM comisarias WHERE nombre LIKE '%QUIMIL%'
UNION ALL
SELECT 27, id FROM comisarias WHERE nombre LIKE '%EL PUESTITO%'
UNION ALL
SELECT 27, id FROM comisarias WHERE nombre LIKE '%AMBERES%'
UNION ALL
SELECT 27, id FROM comisarias WHERE nombre LIKE '%SANTA CRUZ%';
