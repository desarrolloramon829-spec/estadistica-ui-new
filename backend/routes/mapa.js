const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Mapa de validación delito-modus operandi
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

// Mapa de franjas horarias
const FRANJAS_HORARIAS = {
    'MADRUGADA': { inicio: '00:00', fin: '04:59' },
    'MANANA': { inicio: '05:00', fin: '08:59' },
    'VESPERTINA': { inicio: '09:00', fin: '12:59' },
    'SIESTA': { inicio: '13:00', fin: '16:59' },
    'TARDE': { inicio: '17:00', fin: '19:59' },
    'NOCHE': { inicio: '20:00', fin: '23:59' }
};

// Mapa de validación lugar_hecho → detalle_lugar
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
    'ESTABLECIMIENTO_PRIVADO': ['CARCEL_PENAL','FRACCIONADORA', 'HOGAR_DE_MENORES', 'COMEDORES', 'IGLESIA', 'IGLESIA_CATOLICA', 'PARROQUIA', 'TEMPLO_EVANGELISTA', 'MUSEO', 'CIC', 'CEMENTERIO', 'CLUB', 'GIMNASIO', 'CANCHA', 'LOCAL_BAILABLE', 'CASINO', 'SALON_DE_FIESTA', 'COMPLEJO', 'PARQUE_INDUSTRIAL', 'COMPLEJO','DEPOSITO', 'GALPON', 'ESTACIONAMIENTO', 'COCHERA', 'HOSTEL', 'HOSTAL', 'CONSTRUCTORA', 'FUNDACION', 'VETERINARIA', 'OFICINA', 'TALLER', 'LAVADERO_VEHICULOS'],
    'CAMPO': ['FINCA', 'CRIADERO', 'CASA', 'INGENIO', 'CRIADERO', 'CANAVERAL', 'POZO_DE_AGUA', 'SILO', 'DESCAMPADO', 'BALDIO', 'TERRENO_PRIVADO'],
    'PREDIO': ['FINCA', 'TERRENO_PRIVADO', 'COMPLEJO', 'MUNICIPALIDAD', 'DEPOSITO', 'INGENIO', 'CRIADERO', 'CANAVERAL', 'POZO_DE_AGUA', 'SILO', 'DESCAMPADO', 'BALDIO', 'TALLER', 'TALLER_MECANICO_DE_AUTOMOTORES', 'TALLER_MECANICO_DE_MOTOVEHICULOS', 'METALURGICA', 'CARPINTERIA', 'DESARMADERO', 'FRACCIONADORA', 'DISTRIBUIDORA', 'CONCESIONARIO_DE_AUTOMOTORES', 'VENDEDOR/A_AMBULANTE', 'VIAS_FERREAS'],
    'LUGAR_PUBLICO': ['PLAZA', 'PARQUE', 'PLAZOLETA', 'PEATONAL', 'GALERIA', 'CLUB', 'PARADOR']
};
// Función para validar franja horaria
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

// Función para validar combinación delito-modus
function esDelitoModusInvalido(delito, modus) {
    // Tratar valores vacíos o "N/A" como inválidos
    if (!delito || delito.trim() === '' || delito.toUpperCase().trim() === 'N/A') return true;
    if (!modus || modus.trim() === '' || modus.toUpperCase().trim() === 'N/A') return true;
    const delitoNorm = delito.toUpperCase().trim().replace(/\s+/g, '_').replace(/-/g, '_');
    const modusUpper = modus.toUpperCase().trim();
    let modusNorm = modusUpper.replace(/\s+/g, '_').replace(/-/g, '_');
    let delitoKey = delitoNorm;
    if (delitoNorm.includes('_') && /^\d+_/.test(delitoNorm)) {
        delitoKey = delitoNorm.split('_').slice(1).join('_');
    }
    const modusValidos = VALIDACIONES_DELITO_MODUS[delitoKey];
    if (!modusValidos) return false;
    if (modusUpper.includes('PIRANA')) {
        return !modusValidos.some(m => m.includes('PIRANA'));
    }
    return !modusValidos.includes(modusNorm);
}

// Función para validar lugar_hecho con detalle_lugar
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

// Función para validar elemento sustraído en delitos de vehículos
function esElementoSustraidoInvalido(delito, modus, elementoSustraido) {
    if (!delito && !modus) return false;
    const delitoUpper = (delito || '').toUpperCase();
    const modusUpper = (modus || '').toUpperCase();
    const elementoUpper = (elementoSustraido || '').toUpperCase();
    if (delitoUpper.includes('TENTATIVA')) return false;
    const esMotovehiculo = delitoUpper.includes('MOTOVEHICULO') || modusUpper.includes('MOTOVEHICULO');
    const esAutomotor = delitoUpper.includes('AUTOMOTOR') || modusUpper.includes('AUTOMOTOR');
    if (esMotovehiculo && !elementoUpper.includes('MOTOVEHICULO')) {
        return true;
    }
    if (esAutomotor && !elementoUpper.includes('AUTOMOTOR')) {
        return true;
    }
    return false;
}

// Función para validar arma en robo agravado
function esArmaInvalidaEnRoboAgravado(delito, armaUtilizada) {
    if (!delito) return false;
    const delitoUpper = delito.toUpperCase();
    const armaUpper = (armaUtilizada || '').toUpperCase();
    if (!delitoUpper.includes('ROBO_AGRAVADO') && !delitoUpper.includes('ROBO AGRAVADO')) {
        return false;
    }
    return armaUpper.includes('NINGUNA') || armaUpper.includes('NO_CONSTA');
}

// GET /api/mapa/registros - Obtener todos los registros con coordenadas
router.get('/registros', async (req, res) => {
    try {
        const { id_comisaria, id_regional, delito, modus_operandi, fecha_desde, fecha_hasta } = req.query;

        let query = `
            SELECT 
                h.id,
                h.id_comisaria,
                h.coord_x,
                h.coord_y,
                h.nro_imagen_sumario,
                h.id_allanamiento,
                h.delito_cometido,
                h.modus_operandi,
                h.fecha_delito,
                h.hora_delito,
                h.franja_horaria,
                h.direccion_hecho,
                h.lugar_hecho,
                h.detalle_lugar,
                h.elemento_sustraido,
                h.descripcion_elemento,
                h.arma_utilizada,
                h.mencionado,
                h.hecho_resuelto,
                h.resuelto_por,
                h.reseña_hecho,
                h.fecha_registro,
                h.editado_manualmente,
                h.categoria_especial,
                COALESCE(c.nombre, h.categoria_especial) as comisaria_nombre
            FROM hechos_qgis h
            LEFT JOIN comisarias c ON h.id_comisaria = c.id
            WHERE h.activo_en_dbf = 1 
            AND h.coord_x IS NOT NULL 
            AND h.coord_y IS NOT NULL
        `;

        const params = [];

        if (id_comisaria) {
            // Manejar múltiples comisarías (si viene como string separado por comas o array)
            const comisarias = Array.isArray(id_comisaria) 
                ? id_comisaria 
                : id_comisaria.split(',').map(id => id.trim());
            
            if (comisarias.length === 1) {
                query += ' AND h.id_comisaria = ?';
                params.push(comisarias[0]);
            } else {
                query += ` AND h.id_comisaria IN (${comisarias.map(() => '?').join(',')})`;
                params.push(...comisarias);
            }
        } else if (id_regional) {
            // Verificar si es una categoría especial (ABIGEATO o FINCAS)
            if (id_regional === 'ABIGEATO' || id_regional === 'FINCAS') {
                query += ' AND h.categoria_especial = ?';
                params.push(id_regional);
            } else {
                query += ' AND c.id_regional = ?';
                params.push(id_regional);
            }
        }

        if (delito) {
            query += ' AND h.delito_cometido LIKE ?';
            params.push(`%${delito}%`);
            
            // Si es ESTAFA o TENTATIVA DE ESTAFA, forzar modalidad CUENTO_DEL_TIO
            if (delito.toUpperCase().includes('ESTAFA')) {
                query += ' AND h.modus_operandi = ?';
                params.push('CUENTO_DEL_TIO');
            }
        }

        if (modus_operandi && !delito?.toUpperCase().includes('ESTAFA')) {
            query += ' AND h.modus_operandi = ?';
            params.push(modus_operandi);
        }

        if (req.query.elemento_sustraido) {
            query += ' AND h.elemento_sustraido LIKE ?';
            const elem = req.query.elemento_sustraido;
            params.push(`%${elem}%`);
        }

        if (fecha_desde) {
            query += ' AND h.fecha_delito_date >= ?';
            params.push(fecha_desde);
        }

        if (fecha_hasta) {
            query += ' AND h.fecha_delito_date <= ?';
            params.push(fecha_hasta);
        }

        query += ' ORDER BY h.fecha_delito_date DESC LIMIT 30000';

        const [rows] = await db.query(query, params);

        // Calcular tiene_errores para cada registro
        rows.forEach(row => {
            let tieneError = false;
            
            // Error básico: sin identificador válido
            if ((!row.nro_imagen_sumario || row.nro_imagen_sumario === '') && 
                (!row.id_allanamiento || row.id_allanamiento === '')) {
                tieneError = true;
            }
            
            // Error: sumario con formato incorrecto
            if (row.nro_imagen_sumario && row.nro_imagen_sumario !== '') {
                const sumarioUpper = row.nro_imagen_sumario.toUpperCase();
                if (!sumarioUpper.startsWith('D-') && !sumarioUpper.startsWith('A-') && 
                    !sumarioUpper.startsWith('EXCEL') && !sumarioUpper.startsWith('MEMORANDUM') && 
                    !sumarioUpper.startsWith('IMG.')) {
                    tieneError = true;
                }
            }
            
            // Error: allanamiento con formato incorrecto
            if (row.id_allanamiento && row.id_allanamiento !== '' && 
                row.id_allanamiento !== row.nro_imagen_sumario) {
                const allaUpper = row.id_allanamiento.toUpperCase();
                if (!allaUpper.startsWith('A-') && !allaUpper.startsWith('EXCEL') && 
                    !allaUpper.startsWith('MEMORANDUM') && !allaUpper.startsWith('IMG.A')) {
                    tieneError = true;
                }
            }
            
            // Error: sin fecha
            if (!row.fecha_delito || row.fecha_delito === '') {
                tieneError = true;
            }
            
            // Error: año 2024 (año anterior)
            if ((row.nro_imagen_sumario && (row.nro_imagen_sumario.endsWith('/2024') || row.nro_imagen_sumario.endsWith('-2024'))) ||
                (row.id_allanamiento && (row.id_allanamiento.endsWith('/2024') || row.id_allanamiento.endsWith('-2024')))) {
                tieneError = true;
            }
            
            // Error: delito-modus incompatible
            if (esDelitoModusInvalido(row.delito_cometido, row.modus_operandi)) {
                tieneError = true;
            }
            
            // Error: franja horaria incorrecta
            if (row.hora_delito && row.franja_horaria && 
                esFranjaHorariaInvalida(row.hora_delito, row.franja_horaria)) {
                tieneError = true;
            }
            
            // Error: elemento sustraído incorrecto
            if (esElementoSustraidoInvalido(row.delito_cometido, row.modus_operandi, row.elemento_sustraido)) {
                tieneError = true;
            }
            
            // Error: falta arma en robo agravado
            if (esArmaInvalidaEnRoboAgravado(row.delito_cometido, row.arma_utilizada)) {
                tieneError = true;
            }
            
            // Error: lugar-detalle incompatible
            if (esLugarDetalleLugarInvalido(row.lugar_hecho, row.detalle_lugar)) {
                tieneError = true;
            }
            
            row.tiene_errores = tieneError ? 1 : 0;
        });

        // Convertir a formato GeoJSON
        const geojson = {
            type: 'FeatureCollection',
            features: rows.map(row => ({
                type: 'Feature',
                geometry: {
                    type: 'Point',
                    coordinates: [parseFloat(row.coord_x), parseFloat(row.coord_y)]
                },
                properties: {
                    id: row.id,
                    sumario: row.nro_imagen_sumario,
                    allanamiento: row.id_allanamiento,
                    delito: row.delito_cometido,
                    modus_operandi: row.modus_operandi,
                    
                    fecha: row.fecha_delito,
                    fecha_registro: row.fecha_registro,
                    hora: row.hora_delito,
                    direccion_hecho: row.direccion_hecho,
                    lugar: row.lugar_hecho,
                    detalle_lugar: row.detalle_lugar,
                    elemento_sustraido: row.elemento_sustraido,
                    descripcion_elemento: row.descripcion_elemento,
                    detalle_elemento_secuestrado_1: row.detalle_elemento_secuestrado_1,
                    detalle_elemento_secuestrado_2: row.detalle_elemento_secuestrado_2,
                    detalle_elemento_secuestrado_3: row.detalle_elemento_secuestrado_3,
                    resuelto: row.hecho_resuelto,
                    resuelto_por: row.resuelto_por,
                    comisaria: row.comisaria_nombre,
                    reseña_hecho: row.reseña_hecho,
                    editado_manualmente: row.editado_manualmente,
                    tiene_errores: row.tiene_errores
                }
            }))
        };

        res.json(geojson);
    } catch (error) {
        console.error('Error obteniendo registros del mapa:', error);
        res.status(500).json({ error: 'Error obteniendo datos del mapa' });
    }
});

// GET /api/mapa/delitos - Obtener lista de delitos para filtro
router.get('/delitos', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT DISTINCT delito_cometido 
            FROM hechos_qgis 
            WHERE activo_en_dbf = 1 
            AND delito_cometido IS NOT NULL 
            AND delito_cometido != ''
            AND delito_cometido REGEXP '^[0-9]+-'
            AND delito_cometido != 'NO CONSTA'
            ORDER BY delito_cometido
        `);
        res.json(rows.map(r => r.delito_cometido));
    } catch (error) {
        console.error('Error obteniendo delitos:', error);
        res.status(500).json({ error: 'Error obteniendo lista de delitos' });
    }
});

// GET /api/mapa/modus-operandi/:delito - Obtener modus operandi según delito
router.get('/modus-operandi/:delito', async (req, res) => {
    try {
        const { delito } = req.params;
        
        // Mapa de validación delito-modus operandi (solo ROBO/HURTO y tentativas)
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

        // Limpiar el delito (quitar prefijos numéricos como "010-", "020-", etc.)
        const delitoLimpio = delito.replace(/^\d+-/, '');
        
        const modusPermitidos = VALIDACIONES_DELITO_MODUS[delitoLimpio];
        
        if (modusPermitidos) {
            res.json(modusPermitidos);
        } else {
            res.json([]);
        }
    } catch (error) {
        console.error('Error obteniendo modus operandi:', error);
        res.status(500).json({ error: 'Error obteniendo modus operandi' });
    }
});

// GET /api/mapa/elementos-sustraidos - Obtener lista de elementos sustraídos
router.get('/elementos-sustraidos', async (req, res) => {
    try {
        const [elementos] = await db.execute(
            `SELECT DISTINCT elemento_sustraido 
             FROM hechos_qgis 
             WHERE elemento_sustraido IS NOT NULL 
               AND elemento_sustraido != '' 
               AND elemento_sustraido != '{}' 
               AND activo_en_dbf = 1
             ORDER BY elemento_sustraido`
        );
        
        // Separar por comas y eliminar duplicados
        const elementosSet = new Set();
        
        elementos.forEach(e => {
            const valor = e.elemento_sustraido;
            // Separar por comas
            if (valor.includes(',')) {
                valor.split(',').forEach(item => {
                    const limpio = item.trim().replace(/[{}]/g, '');
                    if (limpio) {
                        elementosSet.add(limpio);
                    }
                });
            } else {
                const limpio = valor.trim().replace(/[{}]/g, '');
                if (limpio) {
                    elementosSet.add(limpio);
                }
            }
        });
        
        // Convertir a array, filtrar elementos no deseados y ordenar
        const elementosUnicos = Array.from(elementosSet)
            .filter(elemento => elemento !== '#NO_CONSTA' && elemento !== '#OTROS')
            .sort();
        res.json(elementosUnicos);
    } catch (error) {
        console.error('Error obteniendo elementos sustraídos:', error);
        res.status(500).json({ error: 'Error obteniendo elementos sustraídos' });
    }
});

// GET /api/mapa/regionales - Obtener regionales con registros con coordenadas + categorías especiales
router.get('/regionales', async (req, res) => {
    try {
        // Obtener regionales normales
        const [rows] = await db.query(`
            SELECT DISTINCT r.*
            FROM regionales r
            INNER JOIN comisarias c ON c.id_regional = r.id_regional
            INNER JOIN hechos_qgis h ON h.id_comisaria = c.id
            WHERE h.activo_en_dbf = 1 
            AND h.coord_x IS NOT NULL 
            AND h.coord_y IS NOT NULL
            AND c.activa = 1
            ORDER BY r.nombre_regional
        `);

        // Agregar categorías especiales si tienen registros
        const [abigeato] = await db.query(`
            SELECT COUNT(*) as count 
            FROM hechos_qgis 
            WHERE categoria_especial = 'ABIGEATO' 
            AND activo_en_dbf = 1 
            AND coord_x IS NOT NULL 
            AND coord_y IS NOT NULL
        `);

        const [fincas] = await db.query(`
            SELECT COUNT(*) as count 
            FROM hechos_qgis 
            WHERE categoria_especial = 'FINCAS' 
            AND activo_en_dbf = 1 
            AND coord_x IS NOT NULL 
            AND coord_y IS NOT NULL
        `);

        const resultado = [...rows];

        if (abigeato[0].count > 0) {
            resultado.push({ id_regional: 'ABIGEATO', nombre_regional: 'Abigeato' });
        }

        if (fincas[0].count > 0) {
            resultado.push({ id_regional: 'FINCAS', nombre_regional: 'Fincas' });
        }

        res.json(resultado);
    } catch (error) {
        console.error('Error obteniendo regionales:', error);
        res.status(500).json({ error: 'Error obteniendo regionales' });
    }
});

// GET /api/mapa/comisarias - Obtener comisarías con registros con coordenadas
router.get('/comisarias', async (req, res) => {
    try {
        const { id_regional } = req.query;
        
        let query = `
            SELECT DISTINCT c.*
            FROM comisarias c
            INNER JOIN hechos_qgis h ON h.id_comisaria = c.id
            WHERE h.activo_en_dbf = 1 
            AND h.coord_x IS NOT NULL 
            AND h.coord_y IS NOT NULL
            AND c.activa = 1
        `;
        
        const params = [];
        if (id_regional) {
            query += ' AND c.id_regional = ?';
            params.push(id_regional);
        }
        
        query += ' ORDER BY c.nombre';
        
        const [rows] = await db.query(query, params);
        res.json(rows);
    } catch (error) {
        console.error('Error obteniendo comisarías:', error);
        res.status(500).json({ error: 'Error obteniendo comisarías' });
    }
});

// PUT /api/mapa/actualizar-coordenadas - Actualizar coordenadas de un punto
router.put('/actualizar-coordenadas', async (req, res) => {
    try {
        const { id, coord_x, coord_y } = req.body;

        if (!id || !coord_x || !coord_y) {
            return res.status(400).json({ error: 'Faltan datos requeridos' });
        }

        const query = `
            UPDATE hechos_qgis 
            SET coord_x = ?, 
                coord_y = ?, 
                editado_manualmente = 1
            WHERE id = ?
        `;

        await db.query(query, [coord_x, coord_y, id]);

        res.json({ success: true, message: 'Coordenadas actualizadas correctamente' });
    } catch (error) {
        console.error('Error actualizando coordenadas:', error);
        res.status(500).json({ error: 'Error actualizando coordenadas' });
    }
});

// PUT /api/mapa/actualizar-registro - Actualizar cualquier campo de un registro
router.put('/actualizar-registro', async (req, res) => {
    try {
        const { id, campo, valor } = req.body;

        if (!id || !campo) {
            return res.status(400).json({ error: 'Faltan datos requeridos' });
        }

        // Lista de campos editables
        const camposPermitidos = [
            'nro_imagen_sumario', 'id_allanamiento', 'delito_cometido', 
            'modus_operandi', 'fecha_delito', 'hora_delito', 'direccion_hecho',
            'lugar_hecho', 'detalle_lugar', 'hecho_resuelto', 'resuelto_por', 
            'reseña_hecho', 'elemento_sustraido'
        ];

        if (!camposPermitidos.includes(campo)) {
            return res.status(400).json({ error: 'Campo no permitido' });
        }

        const query = `
            UPDATE hechos_qgis 
            SET ${campo} = ?, 
                editado_manualmente = 1
            WHERE id = ?
        `;

        await db.query(query, [valor, id]);

        res.json({ success: true, message: 'Campo actualizado correctamente' });
    } catch (error) {
        console.error('Error actualizando registro:', error);
        res.status(500).json({ error: 'Error actualizando registro' });
    }
});

// GET /api/mapa/dependencias-registro - Obtener todas las dependencias para registro de denuncias (comisarías + dependencias adicionales)
router.get('/dependencias-registro', async (req, res) => {
    try {
        // Obtener comisarías activas
        const [comisarias] = await db.query(`
            SELECT 
                id,
                nombre,
                'COMISARIA' as tipo
            FROM comisarias 
            WHERE activa = 1 
            ORDER BY nombre
        `);

        // Obtener dependencias adicionales activas
        const [dependenciasAdicionales] = await db.query(`
            SELECT 
                id,
                nombre,
                'DEPENDENCIA_ADICIONAL' as tipo
            FROM dependencias_adicionales 
            WHERE activa = 1 
            ORDER BY nombre
        `);

        // Combinar ambas listas
        const todasDependencias = [
            ...comisarias,
            ...dependenciasAdicionales
        ];

        res.json(todasDependencias);
    } catch (error) {
        console.error('Error obteniendo dependencias para registro:', error);
        res.status(500).json({ error: 'Error obteniendo dependencias para registro' });
    }
});

module.exports = router;
