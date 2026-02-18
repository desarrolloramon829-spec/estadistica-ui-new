const express = require('express');
const db = require('../config/database');
const { authMiddleware, checkRole } = require('../middleware/auth');

const router = express.Router();

// Importar funciones de validación desde registros.js
// (Reutilizamos la lógica de validación)
const VALIDACIONES_DELITO_MODUS = {
    'HURTO': ['PUNGA', 'MECHERA', 'OPORTUNISTA', 'HURTO_MOTOVEHICULO', 'HURTO_AUTOMOTOR', 'ESCALAMIENTO', 'INHIBIDOR_ALARMAS', 'VIUDA_NEGRA'],
    'TENTATIVA_DE_HURTO': ['PUNGA', 'MECHERA', 'OPORTUNISTA', 'HURTO_MOTOVEHICULO', 'HURTO_AUTOMOTOR', 'ESCALAMIENTO', 'INHIBIDOR_ALARMAS', 'VIUDA_NEGRA'],
    'TENTATIVAS_DE_HURTO': ['PUNGA', 'MECHERA', 'OPORTUNISTA', 'HURTO_MOTOVEHICULO', 'HURTO_AUTOMOTOR', 'ESCALAMIENTO', 'INHIBIDOR_ALARMAS', 'VIUDA_NEGRA'],
    'ROBO': ['ARREBATO', 'ROBO_MOTOVEHICULO','ROBO_TRANSFORMADORES_(EDET)', 'ROBO_AUTOMOTOR', 'PIRANA (4 O MAS DELINCUENTES)', 'CLAVERO_AUTOS', 'BOQUETERO', 'ROMPE_VIDRIO', 'OPORTUNISTA', 'ESCRUCHE', 'SALIDERA'],
    'TENTATIVA_DE_ROBO': ['ARREBATO', 'ROBO_MOTOVEHICULO', 'ROBO_TRANSFORMADORES_(EDET)', 'ROBO_AUTOMOTOR', 'PIRANA (4 O MAS DELINCUENTES)', 'CLAVERO_AUTOS', 'BOQUETERO', 'ROMPE_VIDRIO', 'OPORTUNISTA', 'ESCRUCHE', 'SALIDERA'],
    'TENTATIVAS_DE_ROBO': ['ARREBATO', 'ROBO_MOTOVEHICULO', 'ROBO_TRANSFORMADORES_(EDET)', 'ROBO_AUTOMOTOR', 'PIRANA (4 O MAS DELINCUENTES)', 'CLAVERO_AUTOS', 'BOQUETERO', 'ROMPE_VIDRIO', 'OPORTUNISTA', 'ESCRUCHE', 'SALIDERA'],
    'ROBO_AGRAVADO': ['ASALTANTE', 'ASALTANTES_EN_BANDA', 'ENTRADERA', 'ARIETE'],
    'TENTATIVA_DE_ROBO_AGRAVADO': ['ASALTANTE', 'ASALTANTES_EN_BANDA', 'ENTRADERA', 'ARIETE'],
    'TENTATIVAS_DE_ROBO_AGRAVADO': ['ASALTANTE', 'ASALTANTES_EN_BANDA', 'ENTRADERA', 'ARIETE']
};

const FRANJAS_HORARIAS = {
    'MADRUGADA': { inicio: '00:00', fin: '04:59' },
    'MANANA': { inicio: '05:00', fin: '08:59' },
    'VESPERTINA': { inicio: '09:00', fin: '12:59' },
    'SIESTA': { inicio: '13:00', fin: '16:59' },
    'TARDE': { inicio: '17:00', fin: '19:59' },
    'NOCHE': { inicio: '20:00', fin: '23:59' }
};

const VALIDACIONES_LUGAR_DETALLE = {
    'VIVIENDA': ['CASA', 'DEPARTAMENTO', 'COUNTRY', 'COUNTRIES', 'EDIFICIO', 'PATIO', 'FONDO', 'GARAGE', 'COCHERA', 'TERRAZA', 'SOTANO', 'INTERIOR', 'EXTERIOR','HALL', 'GALERIA', 'PATIO', 'PENSION', 'KIOSKO', 'FINCA', 'CRIADERO', 'DESPENSA'],
    'VIA_PUBLICA': ['CALLE', 'AVENIDA', 'ESQUINA', 'VEREDA', 'PLAZA', 'PLAZOLETA', 'PARQUE', 'PEATONAL', 'SEMAFORO', 'PARADA_DE_COLECTIVOS', 'ROTONDA', 'AUTOPISTA', 'RUTA', 'VIAS_FERREAS', 'BALDIO', 'DESCAMPADO', 'TERRENO_VALDIO', 'VENDEDOR/A_AMBULANTE', 'PARADA_DE_COLECTIVOS', 'AUTO RURAL', 'PARADOR'],
    'COMERCIO': ['SUPERMERCADO', 'MINISERVICE', 'DESPENSA', 'DRUGSTORE', 'KIOSKO', 'FARMACIA', 'PANADERIA', 'CARNICERIA', 'VERDULERIA', 'FERRETERIA', 'CORRALON', 'LIBRERIA', 'MERCERIA', 'PINTURERIA', 'VETERINARIA', 'GOMERIA', 'ESTACION_DE_SERVICIO', 'LAVADERO_VEHICULOS', 'PELUQUERIA', 'JOYERIA/RELOJERIA', 'LOCAL_VENTA_DE_ARTICULOS_VARIOS', 'LOCAL_VENTA_DE_ELECTRONICA', 'LOCAL_VENTA_DE_INFORMATICA', 'LOCAL_VENTA_DE_REPUESTOS_AUTOMOTOR', 'LOCAL_VENTA_DE_REPUESTOS_MOTOVEHICULOS', 'LOCAL_VENTA-REPARACION_DE_CELULARES', 'LOCAL_VENTAS_DE_ROPA', 'HELADERIA', 'POLLERIA', 'ROTISERIA', 'RESTORANT', 'BAR', 'LOCAL_DE_COMIDAS_RAPIDAS', 'VIVERO', 'FORRAJERIA', 'SEXSHOP', 'ESTETICA', 'ZAPATERIA', 'TALLER', 'TALLER_MECANICO_DE_AUTOMOTORES', 'TALLER_MECANICO_DE_MOTOVEHICULOS', 'METALURGICA', 'CARPINTERIA', 'DESARMADERO', 'FRACCIONADORA', 'DISTRIBUIDORA', 'CONCESIONARIO_DE_AUTOMOTORES', , 'CINE', 'TEATRO', 'CIRCO', 'LOCAL_BAILABLE', 'CASINO', 'SALON_DE_FIESTA', 'QUINIELA', 'ESTACIONAMIENTO', 'OFICINA', 'DEPOSITO', 'MERCOFRUT', 'MERCADO_EN_GENERAL', 'GIMNASIO', 'SHOPPING', 'PARADOR', 'GALERIA', 'CYBER_CAFE', 'PAGO_FACIL', 'RAPIPAGO', 'COCHERA', 'CAJERO_AUTOMATICO', 'CAJERO', ],
    'ESTABLECIMIENTO_EDUCATIVO_PUBLICO': ['ESCUELA_PRIMARIA', 'ESCUELA_SECUNDARIA', 'ESCUELA_TECNICA', 'ESCUELA_ESPECIAL', 'ESCUELA_DE_OFICIOS', 'COLEGIO_PRIMARIO', 'COLEGIO_SECUNDARIO', 'JARDIN_DE_INFANTES', 'UNIVERSIDAD', 'INSTITUTO', 'ESTACIONAMIENTO', 'PATIO'],
    'ESTABLECIMIENTO_EDUCATIVO_PRIVADO': ['ESCUELA_PRIMARIA', 'ESCUELA_SECUNDARIA', 'ESCUELA_TECNICA', 'ESCUELA_ESPECIAL', 'ESCUELA_DE_OFICIOS', 'COLEGIO_PRIMARIO', 'COLEGIO_SECUNDARIO', 'JARDIN_DE_INFANTES', 'UNIVERSIDAD', 'INSTITUTO', 'ESTACIONAMIENTO', 'PATIO'],
    'ESTABLECIMIENTO_PUBLICO_SALUD': ['HOSPITAL', 'CLINICA', 'SANATORIO', 'MATERNIDAD', 'CAPS', 'CENTRO_MEDICO', 'CONSULTORIO', 'CONSULTORIO_ODONTOLOGICO', 'GERIATRICO', 'ESTACIONAMIENTO', 'PATIO'],
    'ESTABLECIMIENTO_PRIVADO_DE_SALUD': ['HOSPITAL', 'CLINICA', 'SANATORIO', 'MATERNIDAD', 'CAPS', 'CENTRO_MEDICO', 'CONSULTORIO', 'CONSULTORIO_ODONTOLOGICO', 'GERIATRICO', 'ESTACIONAMIENTO', 'PATIO'],
    'OFICINA': ['OFICINA', 'CONSULTORIO', 'ESCRIBANIA', 'OBRA_SOCIAL', 'SEGUROS', 'FUNDACION', 'MUNICIPALIDAD', 'SEDE_POLITICA'],
    'BANCO': ['CAJERO_AUTOMATICO', 'CAJERO', 'OFICINA', 'ESTACIONAMIENTO'],
    'LUGAR_DE_ESPARCIMIENTO': ['PLAZA', 'PARQUE', 'CANCHA'],
    'HOTEL': ['HOTEL', 'HOSTEL', 'HOSTAL', 'HOTEL_TRANSITORIO', 'ESTACIONAMIENTO'],
    'TRANSPORTE_PUBLICO_DE_PASAJEROS': ['COLECTIVO', 'TAXI', 'UBER'],
    'TRANSPORTE_OTROS': ['DELIVERY', 'TAXI', 'UBER','COLECTIVO', 'AUTO RURAL', 'VIAS_FERREAS'],
    'EDIFICIO': ['EDIFICIO', 'HOTEL', 'DEPARTAMENTO', 'HALL', 'TERRAZA', 'SOTANO', 'COCHERA', 'GALERIA', 'PATIO', 'ESTACIONAMIENTO', 'OFICINA', 'GARAGE'],
    'OBRAS_EN_CONSTRUCCION': null, 
    'ESTABLECIMIENTO_PUBLICO': ['CARCEL_PENAL', 'HOGAR_DE_MENORES', 'COMEDORES', 'IGLESIA', 'IGLESIA_CATOLICA', 'PARROQUIA', 'TEMPLO_EVANGELISTA', 'MUSEO', 'CIC', 'CEMENTERIO', 'COMPLEJO','DEPOSITO', 'TERMINAL_DE_OMNIBUS', 'FUNDACION', 'VETERINARIA', 'OFICINA', 'TALLER', 'MUNICIPALIDAD'],
    'ESTABLECIMIENTO_PRIVADO': ['CARCEL_PENAL', 'FRACCIONADORA', 'HOGAR_DE_MENORES', 'COMEDORES', 'IGLESIA', 'IGLESIA_CATOLICA', 'PARROQUIA', 'TEMPLO_EVANGELISTA', 'MUSEO', 'CIC', 'CEMENTERIO', 'CLUB', 'GIMNASIO', 'CANCHA', 'LOCAL_BAILABLE', 'CASINO', 'SALON_DE_FIESTA', 'COMPLEJO', 'PARQUE_INDUSTRIAL', 'COMPLEJO','DEPOSITO', 'GALPON', 'ESTACIONAMIENTO', 'COCHERA', 'HOSTEL', 'HOSTAL', 'CONSTRUCTORA', 'FUNDACION', 'VETERINARIA', 'OFICINA', 'TALLER', 'LAVADERO_VEHICULOS'],
    'CAMPO': ['FINCA', 'CRIADERO', 'CASA', 'INGENIO', 'CRIADERO', 'CANAVERAL', 'POZO_DE_AGUA', 'SILO', 'DESCAMPADO', 'BALDIO', 'TERRENO_PRIVADO'],
    'PREDIO': ['FINCA', 'TERRENO_PRIVADO', 'COMPLEJO', 'MUNICIPALIDAD', 'DEPOSITO', 'INGENIO', 'CRIADERO', 'CANAVERAL', 'POZO_DE_AGUA', 'SILO', 'DESCAMPADO', 'BALDIO', 'TALLER', 'TALLER_MECANICO_DE_AUTOMOTORES', 'TALLER_MECANICO_DE_MOTOVEHICULOS', 'METALURGICA', 'CARPINTERIA', 'DESARMADERO', 'FRACCIONADORA', 'DISTRIBUIDORA', 'CONCESIONARIO_DE_AUTOMOTORES', 'VENDEDOR/A_AMBULANTE', 'VIAS_FERREAS'],
    'LUGAR_PUBLICO': ['PLAZA', 'PARQUE', 'PLAZOLETA', 'PEATONAL', 'GALERIA', 'CLUB', 'PARADOR']
};

function esFranjaHorariaInvalida(hora, franja) {
    if (!hora || !franja) return false;
    const horaMatch = hora.match(/(\d{2}):(\d{2})/);
    if (!horaMatch) return false;
    const horaNum = horaMatch[1] + ':' + horaMatch[2];
    const franjaNorm = franja.toUpperCase().replace(/[_\(\)]/g, '').trim();
    let franjaKey = null;
    for (const key in FRANJAS_HORARIAS) {
        if (franjaNorm.includes(key)) {
            franjaKey = key;
            break;
        }
    }
    if (!franjaKey) return false;
    const rango = FRANJAS_HORARIAS[franjaKey];
    return horaNum < rango.inicio || horaNum > rango.fin;
}

function esDelitoModusInvalido(delito, modus) {
    if (!delito || !modus) return false;
    const delitoNorm = delito.toUpperCase().trim().replace(/\s+/g, '_').replace(/-/g, '_');
    const modusUpper = modus.toUpperCase().trim();
    let modusNorm = modusUpper.replace(/\s+/g, '_').replace(/-/g, '_');
    let delitoKey = delitoNorm;
    if (delitoNorm.includes('_') && /^\d+_/.test(delitoNorm)) {
        delitoKey = delitoNorm.split('_').slice(1).join('_');
    }
    const modusValidos = VALIDACIONES_DELITO_MODUS[delitoKey];
    if (!modusValidos) return false;
    
    // CASO ESPECIAL: Para PIRANA, verificar si contiene la palabra clave
    if (modusUpper.includes('PIRANA')) {
        return !modusValidos.some(m => m.includes('PIRANA'));
    }
    
    // Para el resto, validación exacta
    return !modusValidos.includes(modusNorm);
}

function esElementoSustraidoInvalido(delito, modus, elementoSustraido) {
    if (!delito && !modus) return false;
    const delitoUpper = (delito || '').toUpperCase();
    const modusUpper = (modus || '').toUpperCase();
    const elementoUpper = (elementoSustraido || '').toUpperCase();
    if (delitoUpper.includes('TENTATIVA')) return false;
    const esMotovehiculo = delitoUpper.includes('MOTOVEHICULO') || modusUpper.includes('MOTOVEHICULO');
    const esAutomotor = delitoUpper.includes('AUTOMOTOR') || modusUpper.includes('AUTOMOTOR');
    if (esMotovehiculo && !elementoUpper.includes('MOTOVEHICULO')) return true;
    if (esAutomotor && !elementoUpper.includes('AUTOMOTOR')) return true;
    return false;
}

function esArmaInvalidaEnRoboAgravado(delito, armaUtilizada) {
    if (!delito) return false;
    const delitoUpper = delito.toUpperCase();
    const armaUpper = (armaUtilizada || '').toUpperCase();
    if (!delitoUpper.includes('ROBO_AGRAVADO') && !delitoUpper.includes('ROBO AGRAVADO')) return false;
    return armaUpper.includes('#NINGUNA') || armaUpper.includes('#NO_CONSTA');
}

function esLugarDetalleLugarInvalido(lugarHecho, detalleLugar) {
    if (!lugarHecho || !detalleLugar) return false;
    if (lugarHecho === '#NO_CONSTA' || lugarHecho === '#OTRO') return true;
    if (detalleLugar === '#NO_CONSTA' || detalleLugar === '#OTRO') return true;
    const lugarNorm = lugarHecho.toUpperCase().trim().replace(/\s+/g, '_');
    const detalleNorm = detalleLugar.toUpperCase().trim().replace(/\s+/g, '_');
    const detallesValidos = VALIDACIONES_LUGAR_DETALLE[lugarNorm];
    if (!detallesValidos) return false;
    if (detallesValidos === null) return false;
    return !detallesValidos.includes(detalleNorm);
}

// Obtener todos los operadores con sus comisarías y errores (solo admin)
router.get('/', authMiddleware, checkRole('admin'), async (req, res) => {
    try {
        // Obtener operadores
        const [operadores] = await db.execute(
            `SELECT * FROM operadores WHERE activo = 1 ORDER BY numero_orden, nombre_completo`
        );

        // Para cada operador, obtener sus comisarías con errores
        for (let operador of operadores) {
            const [comisarias] = await db.execute(
                `SELECT c.id, c.nombre, c.region
                 FROM comisarias c
                 INNER JOIN operador_comisaria oc ON c.id = oc.id_comisaria
                 WHERE oc.id_operador = ?
                 ORDER BY c.nombre`,
                [operador.id]
            );
            
            // Para cada comisaría, contar errores con todas las validaciones
            for (let comisaria of comisarias) {
                // Obtener TODOS los registros activos (sin filtrar por tipo de error en SQL)
                const [todosRegistros] = await db.execute(
                    `SELECT * FROM hechos_qgis 
                     WHERE id_comisaria = ? 
                     AND activo_en_dbf = 1 
                     AND (editado_manualmente IS NULL OR editado_manualmente = 0)
                     ORDER BY fecha_delito_date DESC, fecha_registro DESC`,
                    [comisaria.id]
                );
                
                // Contar cada tipo de error
                let erroresSinIdentificador = 0;
                let erroresFormatoSumario = 0;
                let erroresSinFecha = 0;
                let erroresDelitoModus = 0;
                let erroresFranjaHoraria = 0;
                let erroresElementoSustraido = 0;
                let erroresArmaRoboAgravado = 0;
                let erroresLugarDetalle = 0;
                let erroresAllanamientoIncorrecto = 0;
                let erroresAnio2024 = 0;
                
                todosRegistros.forEach(reg => {
                    // Sin identificador
                    if ((reg.nro_imagen_sumario == null || reg.nro_imagen_sumario === '') && 
                        (reg.id_allanamiento == null || reg.id_allanamiento === '')) {
                        erroresSinIdentificador++;
                    }
                    
                    // Formato sumario inválido
                    if (reg.nro_imagen_sumario && reg.nro_imagen_sumario !== '') {
                        const sumarioUpper = reg.nro_imagen_sumario.toUpperCase();
                        if (!sumarioUpper.startsWith('D-') && !sumarioUpper.startsWith('A-') && 
                            !sumarioUpper.startsWith('EXCEL') && !sumarioUpper.startsWith('MEMORANDUM') && 
                            !sumarioUpper.startsWith('IMG.')) {
                            erroresFormatoSumario++;
                        }
                    }
                    
                    // Allanamiento incorrecto
                    if (reg.id_allanamiento && reg.id_allanamiento !== '' && 
                        reg.id_allanamiento !== reg.nro_imagen_sumario) {
                        const allanamientoUpper = reg.id_allanamiento.toUpperCase();
                        if (!allanamientoUpper.startsWith('A-') && !allanamientoUpper.startsWith('EXCEL') && 
                            !allanamientoUpper.startsWith('MEMORANDUM') && !allanamientoUpper.startsWith('IMG.A-')) {
                            erroresAllanamientoIncorrecto++;
                        }
                    }
                    
                    // Sin fecha
                    if (!reg.fecha_delito || reg.fecha_delito === '') {
                        erroresSinFecha++;
                    }
                    
                    // Año 2024
                    const tieneAnio2024 = (reg.nro_imagen_sumario && (reg.nro_imagen_sumario.endsWith('/2024') || reg.nro_imagen_sumario.endsWith('-2024'))) ||
                                         (reg.id_allanamiento && (reg.id_allanamiento.endsWith('/2024') || reg.id_allanamiento.endsWith('-2024')));
                    if (tieneAnio2024) {
                        erroresAnio2024++;
                    }
                    
                    // Delito-Modus
                    if (reg.delito_cometido && reg.modus_operandi && 
                        esDelitoModusInvalido(reg.delito_cometido, reg.modus_operandi)) {
                        erroresDelitoModus++;
                    }
                    
                    // Franja horaria
                    if (reg.hora_delito && reg.franja_horaria && 
                        esFranjaHorariaInvalida(reg.hora_delito, reg.franja_horaria)) {
                        erroresFranjaHoraria++;
                    }
                    
                    // Elemento sustraído
                    if (esElementoSustraidoInvalido(reg.delito_cometido, reg.modus_operandi, reg.elemento_sustraido)) {
                        erroresElementoSustraido++;
                    }
                    
                    // Arma en robo agravado
                    if (esArmaInvalidaEnRoboAgravado(reg.delito_cometido, reg.arma_utilizada)) {
                        erroresArmaRoboAgravado++;
                    }
                    
                    // Lugar-Detalle
                    if (esLugarDetalleLugarInvalido(reg.lugar_hecho, reg.detalle_lugar)) {
                        erroresLugarDetalle++;
                    }
                });
                
                // Guardar desglose de errores
                comisaria.errores_sin_identificador = erroresSinIdentificador;
                comisaria.errores_formato_sumario = erroresFormatoSumario;
                comisaria.errores_sin_fecha = erroresSinFecha;
                comisaria.errores_delito_modus = erroresDelitoModus;
                comisaria.errores_franja_horaria = erroresFranjaHoraria;
                comisaria.errores_elemento_sustraido = erroresElementoSustraido;
                comisaria.errores_arma_robo_agravado = erroresArmaRoboAgravado;
                comisaria.errores_lugar_detalle = erroresLugarDetalle;
                comisaria.errores_allanamiento_incorrecto = erroresAllanamientoIncorrecto;
                comisaria.errores_anio_2024 = erroresAnio2024;
                
                // Total de errores = SUMA de todos los tipos de errores
                comisaria.errores = erroresSinIdentificador + erroresFormatoSumario + erroresSinFecha +
                                   erroresDelitoModus + erroresFranjaHoraria + erroresElementoSustraido +
                                   erroresArmaRoboAgravado + erroresLugarDetalle + erroresAllanamientoIncorrecto +
                                   erroresAnio2024;
            }
            
            operador.comisarias = comisarias;
        }

        res.json(operadores);
    } catch (error) {
        console.error('Error obteniendo operadores:', error);
        res.status(500).json({ error: 'Error obteniendo operadores' });
    }
});

// Obtener comisarías sin asignar (solo admin)
router.get('/comisarias-disponibles', authMiddleware, checkRole('admin'), async (req, res) => {
    try {
        const [comisarias] = await db.execute(
            `SELECT c.* 
             FROM comisarias c
             LEFT JOIN operador_comisaria oc ON c.id = oc.id_comisaria
             WHERE oc.id IS NULL
             ORDER BY c.nombre`
        );
        
        res.json(comisarias);
    } catch (error) {
        console.error('Error obteniendo comisarías disponibles:', error);
        res.status(500).json({ error: 'Error obteniendo comisarías disponibles' });
    }
});

// Crear operador (solo admin)
router.post('/', authMiddleware, checkRole('admin'), async (req, res) => {
    try {
        const { nombre_completo, numero_orden } = req.body;

        const [result] = await db.execute(
            `INSERT INTO operadores (nombre_completo, numero_orden) VALUES (?, ?)`,
            [nombre_completo, numero_orden || null]
        );

        res.json({ success: true, id: result.insertId });
    } catch (error) {
        console.error('Error creando operador:', error);
        res.status(500).json({ error: 'Error creando operador' });
    }
});

// Actualizar operador (solo admin)
router.put('/:id', authMiddleware, checkRole('admin'), async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre_completo, numero_orden } = req.body;

        await db.execute(
            `UPDATE operadores SET nombre_completo = ?, numero_orden = ? WHERE id = ?`,
            [nombre_completo, numero_orden || null, id]
        );

        res.json({ success: true });
    } catch (error) {
        console.error('Error actualizando operador:', error);
        res.status(500).json({ error: 'Error actualizando operador' });
    }
});

// Eliminar operador (solo admin)
router.delete('/:id', authMiddleware, checkRole('admin'), async (req, res) => {
    try {
        const { id } = req.params;

        await db.execute(`UPDATE operadores SET activo = 0 WHERE id = ?`, [id]);

        res.json({ success: true });
    } catch (error) {
        console.error('Error eliminando operador:', error);
        res.status(500).json({ error: 'Error eliminando operador' });
    }
});

// Asignar comisaría a operador (solo admin)
router.post('/:id/comisarias', authMiddleware, checkRole('admin'), async (req, res) => {
    try {
        const { id } = req.params;
        const { id_comisaria } = req.body;

        await db.execute(
            `INSERT INTO operador_comisaria (id_operador, id_comisaria) VALUES (?, ?)`,
            [id, id_comisaria]
        );

        res.json({ success: true });
    } catch (error) {
        console.error('Error asignando comisaría:', error);
        res.status(500).json({ error: 'Error asignando comisaría' });
    }
});

// Quitar comisaría de operador (solo admin)
router.delete('/:id/comisarias/:id_comisaria', authMiddleware, checkRole('admin'), async (req, res) => {
    try {
        const { id, id_comisaria } = req.params;

        await db.execute(
            `DELETE FROM operador_comisaria WHERE id_operador = ? AND id_comisaria = ?`,
            [id, id_comisaria]
        );

        res.json({ success: true });
    } catch (error) {
        console.error('Error quitando comisaría:', error);
        res.status(500).json({ error: 'Error quitando comisaría' });
    }
});

module.exports = router;
