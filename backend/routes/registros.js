const express = require('express');
const db = require('../config/database');
const { authMiddleware, checkRole } = require('../middleware/auth');

const router = express.Router();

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

// Función para validar franja horaria
function esFranjaHorariaInvalida(hora, franja) {
    if (!hora || !franja) return false;
    
    // Extraer solo HH:MM de la hora (puede venir como "05:00:30" o "05:00")
    const horaMatch = hora.match(/(\d{2}):(\d{2})/);
    if (!horaMatch) return false;
    
    const horaNum = horaMatch[1] + ':' + horaMatch[2];
    
    // Normalizar franja (quitar guiones bajos, paréntesis, etc.)
    const franjaNorm = franja.toUpperCase().replace(/[_\(\)]/g, '').trim();
    let franjaKey = null;
    
    // Buscar la clave de franja que coincida
    for (const key in FRANJAS_HORARIAS) {
        if (franjaNorm.includes(key)) {
            franjaKey = key;
            break;
        }
    }
    
    if (!franjaKey) return false;
    
    const rango = FRANJAS_HORARIAS[franjaKey];
    
    // Comparar si la hora está dentro del rango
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
    
    // Extraer el nombre del delito si viene con código (ej: "050-HURTO" -> "HURTO")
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

// Función para validar lugar_hecho con detalle_lugar
function esLugarDetalleLugarInvalido(lugarHecho, detalleLugar) {
    if (!lugarHecho || !detalleLugar) return false;
    
    // #NO_CONSTA y #OTRO se consideran error
    if (lugarHecho === '#NO_CONSTA' || lugarHecho === '#OTRO') return true;
    if (detalleLugar === '#NO_CONSTA' || detalleLugar === '#OTRO') return true;
    
    const lugarNorm = lugarHecho.toUpperCase().trim().replace(/\s+/g, '_');
    const detalleNorm = detalleLugar.toUpperCase().trim().replace(/\s+/g, '_');
    
    const detallesValidos = VALIDACIONES_LUGAR_DETALLE[lugarNorm];
    
    // Si no tenemos validación para este lugar_hecho, no es inválido
    if (!detallesValidos) return false;
    
    // OBRAS_EN_CONSTRUCCION acepta cualquier detalle
    if (detallesValidos === null) return false;
    
    // Es inválido si el detalle NO está en la lista de válidos
    return !detallesValidos.includes(detalleNorm);
}

// Función para validar elemento sustraído en delitos de vehículos
function esElementoSustraidoInvalido(delito, modus, elementoSustraido) {
    if (!delito && !modus) return false;
    
    const delitoUpper = (delito || '').toUpperCase();
    const modusUpper = (modus || '').toUpperCase();
    const elementoUpper = (elementoSustraido || '').toUpperCase();
    
    // No validar si es una tentativa (no se sustrajo nada)
    if (delitoUpper.includes('TENTATIVA')) return false;
    
    // Verificar si es un delito/modus de motovehículo
    const esMotovehiculo = delitoUpper.includes('MOTOVEHICULO') || modusUpper.includes('MOTOVEHICULO');
    // Verificar si es un delito/modus de automotor
    const esAutomotor = delitoUpper.includes('AUTOMOTOR') || modusUpper.includes('AUTOMOTOR');
    
    // Si es delito de motovehículo, debe tener "MOTOVEHICULO" en elemento sustraído
    if (esMotovehiculo && !elementoUpper.includes('MOTOVEHICULO')) {
        return true;
    }
    
    // Si es delito de automotor, debe tener "AUTOMOTOR" en elemento sustraído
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
    
    // Solo validar si es robo agravado o tentativa de robo agravado
    if (!delitoUpper.includes('ROBO_AGRAVADO') && !delitoUpper.includes('ROBO AGRAVADO')) {
        return false;
    }
    
    // Es inválido si el arma es NINGUNA o NO_CONSTA
    return armaUpper.includes('NINGUNA') || armaUpper.includes('NO_CONSTA');
}

// Función para clasificar tipo de delito
function esDelitoRoboHurto(delito) {
    if (!delito) return false;
    const delitoUpper = delito.toUpperCase();
    return delitoUpper.includes('HURTO') || delitoUpper.includes('ROBO');
}

// Obtener registros de una comisaría con filtros
router.get('/:id_comisaria', authMiddleware, async (req, res) => {
    try {
        const { id_comisaria } = req.params;
        const { fecha_desde, fecha_hasta, tipo, estado_resolucion } = req.query;
        const limit = parseInt(req.query.limit) || 20;
        const offset = parseInt(req.query.offset) || 0;

        let query = `
            SELECT * FROM hechos_qgis 
            WHERE id_comisaria = ? AND activo_en_dbf = 1
        `;
        const params = [id_comisaria];

        // Filtro por rango de fechas
        if (fecha_desde && fecha_hasta) {
            query += ` AND fecha_delito_date BETWEEN ? AND ?`;
            params.push(fecha_desde, fecha_hasta);
        }

        // Filtro por tipo (denuncias o procedimientos) - case insensitive
        if (tipo === 'denuncias') {
            query += ` AND (UPPER(nro_imagen_sumario) LIKE 'D-%' OR UPPER(nro_imagen_sumario) LIKE 'IMG.D%') AND (id_allanamiento IS NULL OR id_allanamiento = '')`;
        } else if (tipo === 'procedimientos') {
            query += ` AND (
                -- Procedimientos en sumario
                UPPER(nro_imagen_sumario) LIKE 'A-%' OR UPPER(nro_imagen_sumario) LIKE 'EXCEL%' OR UPPER(nro_imagen_sumario) LIKE 'MEMORANDUM%' OR UPPER(nro_imagen_sumario) LIKE 'IMG.%'
                OR 
                -- Cualquier registro que tenga allanamiento válido (incluso si sumario es D-)
                (id_allanamiento IS NOT NULL AND id_allanamiento != '' AND 
                 (UPPER(id_allanamiento) LIKE 'A-%' OR UPPER(id_allanamiento) LIKE 'EXCEL%' OR UPPER(id_allanamiento) LIKE 'MEMORANDUM%' OR UPPER(id_allanamiento) LIKE 'IMG.%'))
            )`;
        } else if (tipo === 'robo') {
            query += ` AND (UPPER(delito_cometido) LIKE '%ROBO%' AND UPPER(delito_cometido) NOT LIKE '%HURTO%' AND UPPER(delito_cometido) NOT LIKE '%TENTATIVA%')`;
        } else if (tipo === 'hurto') {
            query += ` AND (UPPER(delito_cometido) LIKE '%HURTO%' AND UPPER(delito_cometido) NOT LIKE '%TENTATIVA%')`;
        } else if (tipo === 'tentativa_robo') {
            query += ` AND UPPER(delito_cometido) LIKE '%TENTATIVA%' AND UPPER(delito_cometido) LIKE '%ROBO%'`;
        } else if (tipo === 'tentativa_hurto') {
            query += ` AND UPPER(delito_cometido) LIKE '%TENTATIVA%' AND UPPER(delito_cometido) LIKE '%HURTO%'`;
        } else if (tipo === 'estafa_cuento_tio') {
            query += ` AND UPPER(delito_cometido) LIKE '%ESTAFA%' AND UPPER(modus_operandi) LIKE '%CUENTO%'`;
        } else if (tipo === 'otros') {
            query += ` AND (delito_cometido IS NOT NULL AND delito_cometido != '' AND UPPER(delito_cometido) NOT LIKE '%HURTO%' AND UPPER(delito_cometido) NOT LIKE '%ROBO%')`;
        }

        // Filtro por estado de resolución
        if (estado_resolucion === 'si') {
            query += ` AND UPPER(TRIM(hecho_resuelto)) = 'SI'`;
        } else if (estado_resolucion === 'parcialmente') {
            query += ` AND UPPER(TRIM(hecho_resuelto)) = 'PARCIALMENTE'`;
        } else if (estado_resolucion === 'esclarecidos') {
            query += ` AND (UPPER(TRIM(hecho_resuelto)) = 'SI' OR UPPER(TRIM(hecho_resuelto)) = 'PARCIALMENTE')`;
        }

        query += ` ORDER BY fecha_delito_date DESC, hora_delito DESC`;
        query += ` LIMIT ${limit} OFFSET ${offset}`;

        const [registros] = await db.execute(query, params);
        res.json(registros);
    } catch (error) {
        console.error('Error obteniendo registros:', error);
        res.status(500).json({ error: 'Error obteniendo registros' });
    }
});

// Obtener registros con errores de carga
router.get('/:id_comisaria/errores', authMiddleware, checkRole('filtrador', 'admin'), async (req, res) => {
    try {
        const { id_comisaria } = req.params;
        const { fecha_desde, fecha_hasta } = req.query;

        let query = `
            SELECT * FROM hechos_qgis 
            WHERE id_comisaria = ? 
            AND activo_en_dbf = 1
            AND (editado_manualmente IS NULL OR editado_manualmente = 0)
        `;
        
        const params = [id_comisaria];
        
        // Filtro por rango de fechas (pero excluir registros de 2024 del filtro)
        if (fecha_desde && fecha_hasta) {
            query += ` AND (
                fecha_delito_date BETWEEN ? AND ?
                OR nro_imagen_sumario LIKE '%/2024'
                OR nro_imagen_sumario LIKE '%-2024'
                OR id_allanamiento LIKE '%/2024'
                OR id_allanamiento LIKE '%-2024'
            )`;
            params.push(fecha_desde, fecha_hasta);
        }
        
        query += `
            AND (
                -- Sin identificador válido
                (nro_imagen_sumario IS NULL OR nro_imagen_sumario = '') 
                AND (id_allanamiento IS NULL OR id_allanamiento = '')
                OR
                -- Sumario con formato incorrecto (excepto los válidos)
                (nro_imagen_sumario IS NOT NULL AND nro_imagen_sumario != '' AND
                    UPPER(nro_imagen_sumario) NOT LIKE 'D-%' 
                    AND UPPER(nro_imagen_sumario) NOT LIKE 'A-%' 
                    AND UPPER(nro_imagen_sumario) NOT LIKE 'EXCEL%' 
                    AND UPPER(nro_imagen_sumario) NOT LIKE 'MEMORANDUM%'
                    AND UPPER(nro_imagen_sumario) NOT LIKE 'IMG.%'
                )
                OR
                -- Allanamiento con formato incorrecto
                (id_allanamiento IS NOT NULL AND id_allanamiento != '' 
                    AND id_allanamiento != nro_imagen_sumario
                    AND UPPER(id_allanamiento) NOT LIKE 'A-%' 
                    AND UPPER(id_allanamiento) NOT LIKE 'EXCEL%' 
                    AND UPPER(id_allanamiento) NOT LIKE 'MEMORANDUM%'
                    AND UPPER(id_allanamiento) NOT LIKE 'IMG.A-%'
                )
                OR
                -- Sin fecha
                fecha_delito IS NULL OR fecha_delito = ''
                OR
                -- Registros de 2024 (año anterior)
                nro_imagen_sumario LIKE '%/2024'
                OR nro_imagen_sumario LIKE '%-2024'
                OR id_allanamiento LIKE '%/2024'
                OR id_allanamiento LIKE '%-2024'
            )
            ORDER BY fecha_delito_date DESC, fecha_registro DESC
        `;

        const [erroresBasicos] = await db.execute(query, params);
        
        // Query para todos los registros con mismo filtro de fecha
        let queryTodos = `
            SELECT * FROM hechos_qgis 
            WHERE id_comisaria = ? AND activo_en_dbf = 1 
            AND (editado_manualmente IS NULL OR editado_manualmente = 0)
        `;
        const paramsTodos = [id_comisaria];
        
        if (fecha_desde && fecha_hasta) {
            // Incluir registros con fecha en rango O registros de 2024 sin importar fecha
            queryTodos += ` AND (
                fecha_delito_date BETWEEN ? AND ?
                OR nro_imagen_sumario LIKE '%/2024'
                OR nro_imagen_sumario LIKE '%-2024'
                OR id_allanamiento LIKE '%/2024'
                OR id_allanamiento LIKE '%-2024'
            )`;
            paramsTodos.push(fecha_desde, fecha_hasta);
        }
        
        queryTodos += ` ORDER BY fecha_delito_date DESC, fecha_registro DESC`;
        
        const [todosRegistros] = await db.execute(queryTodos, paramsTodos);

        // Validar delito-modus, franja horaria, elemento sustraído, arma en robo agravado, lugar-detalle y año 2024
        const erroresAdicionales = todosRegistros.filter(reg => {
            const tieneErrorDelitoModus = esDelitoModusInvalido(reg.delito_cometido, reg.modus_operandi);
            const tieneErrorFranja = reg.hora_delito && reg.franja_horaria && 
                esFranjaHorariaInvalida(reg.hora_delito, reg.franja_horaria);
            const tieneErrorElemento = esElementoSustraidoInvalido(reg.delito_cometido, reg.modus_operandi, reg.elemento_sustraido);
            const tieneErrorArma = esArmaInvalidaEnRoboAgravado(reg.delito_cometido, reg.arma_utilizada);
            const tieneErrorLugarDetalle = esLugarDetalleLugarInvalido(reg.lugar_hecho, reg.detalle_lugar);
            const tieneErrorAnio2024 = (reg.nro_imagen_sumario && (reg.nro_imagen_sumario.endsWith('/2024') || reg.nro_imagen_sumario.endsWith('-2024'))) ||
                                       (reg.id_allanamiento && (reg.id_allanamiento.endsWith('/2024') || reg.id_allanamiento.endsWith('-2024')));
            return tieneErrorDelitoModus || tieneErrorFranja || tieneErrorElemento || tieneErrorArma || tieneErrorLugarDetalle || tieneErrorAnio2024;
        });

        // Combinar errores (evitando duplicados por id)
        const erroresMap = new Map();
        [...erroresBasicos, ...erroresAdicionales].forEach(error => {
            if (!erroresMap.has(error.id)) {
                // Determinar tipo(s) de error
                const tiposError = [];
                
                // Error de identificador
                if ((!error.nro_imagen_sumario || error.nro_imagen_sumario === '') && 
                    (!error.id_allanamiento || error.id_allanamiento === '')) {
                    tiposError.push('Sin identificador');
                } else {
                    if (error.nro_imagen_sumario && error.nro_imagen_sumario !== '') {
                        const sumarioUpper = error.nro_imagen_sumario.toUpperCase();
                        if (!sumarioUpper.startsWith('D-') && !sumarioUpper.startsWith('A-') && 
                            !sumarioUpper.startsWith('EXCEL') && !sumarioUpper.startsWith('MEMORANDUM') && 
                            !sumarioUpper.startsWith('IMG.')) {
                            tiposError.push('Formato sumario inválido');
                        }
                    }
                    if (error.id_allanamiento && error.id_allanamiento !== '' && 
                        error.id_allanamiento !== error.nro_imagen_sumario) {
                        const allaUpper = error.id_allanamiento.toUpperCase();
                        if (!allaUpper.startsWith('A-') && !allaUpper.startsWith('EXCEL') && 
                            !allaUpper.startsWith('MEMORANDUM') && !allaUpper.startsWith('IMG.A')) {
                            tiposError.push('Formato allanamiento inválido');
                        }
                    }
                }
                
                // Error de fecha
                if (!error.fecha_delito || error.fecha_delito === '') {
                    tiposError.push('Sin fecha');
                }
                
                // Error de año 2024 (año anterior)
                if ((error.nro_imagen_sumario && (error.nro_imagen_sumario.endsWith('/2024') || error.nro_imagen_sumario.endsWith('-2024'))) ||
                    (error.id_allanamiento && (error.id_allanamiento.endsWith('/2024') || error.id_allanamiento.endsWith('-2024')))) {
                    tiposError.push('Registro de año anterior (2024)');
                }
                
                // Error de delito-modus
                if (esDelitoModusInvalido(error.delito_cometido, error.modus_operandi)) {
                    if (!error.delito_cometido || error.delito_cometido.trim() === '' || error.delito_cometido.toUpperCase().trim() === 'N/A') {
                        tiposError.push('Delito vacío o inválido');
                    } else if (!error.modus_operandi || error.modus_operandi.trim() === '' || error.modus_operandi.toUpperCase().trim() === 'N/A') {
                        tiposError.push('Modus operandi vacío o inválido');
                    } else {
                        tiposError.push('Delito-Modus incompatible');
                    }
                }
                
                // Error de franja horaria
                if (error.hora_delito && error.franja_horaria && 
                    esFranjaHorariaInvalida(error.hora_delito, error.franja_horaria)) {
                    tiposError.push('Franja horaria incorrecta');
                }
                
                // Error de elemento sustraído
                if (esElementoSustraidoInvalido(error.delito_cometido, error.modus_operandi, error.elemento_sustraido)) {
                    tiposError.push('Elemento sustraído incorrecto');
                }
                
                // Error de arma en robo agravado
                if (esArmaInvalidaEnRoboAgravado(error.delito_cometido, error.arma_utilizada)) {
                    tiposError.push('Falta arma utilizada');
                }
                
                // Error de lugar-detalle
                if (esLugarDetalleLugarInvalido(error.lugar_hecho, error.detalle_lugar)) {
                    if (error.detalle_lugar === '#NO_CONSTA' || error.detalle_lugar === '#OTRO') {
                        tiposError.push(`Detalle del lugar incorrecto: "${error.detalle_lugar}" no está permitido`);
                    } else if (error.lugar_hecho === '#NO_CONSTA' || error.lugar_hecho === '#OTRO') {
                        tiposError.push(`Lugar del hecho incorrecto: "${error.lugar_hecho}" no está permitido`);
                    } else {
                        tiposError.push(`Clasificación del lugar incorrecta: "${error.detalle_lugar}" no corresponde a "${error.lugar_hecho}"`);
                    }
                }
                
                error.tipo_error = tiposError.join(', ');
                erroresMap.set(error.id, error);
            }
        });

        const errores = Array.from(erroresMap.values());
        res.json(errores);
    } catch (error) {
        console.error('Error obteniendo errores:', error);
        res.status(500).json({ error: 'Error obteniendo errores' });
    }
});

// Obtener errores de carga de TODAS las comisarias desde enero 2026
router.get('/errores-globales', authMiddleware, checkRole('filtrador', 'admin'), async (req, res) => {
    try {
        const { fecha_desde, fecha_hasta } = req.query;

        // Usar enero 2026 como fecha mínima por defecto
        const fechaDesdeDefault = '2026-01-01';
        const fechaDesde = fecha_desde || fechaDesdeDefault;
        const fechaHasta = fecha_hasta || new Date().toISOString().split('T')[0];

        let query = `
            SELECT h.*, c.nombre AS nombre_comisaria, r.nombre_regional
            FROM hechos_qgis h
            LEFT JOIN comisarias c ON h.id_comisaria = c.id
            LEFT JOIN regionales r ON c.id_regional = r.id_regional
            WHERE h.activo_en_dbf = 1
            AND (h.editado_manualmente IS NULL OR h.editado_manualmente = 0)
            AND h.fecha_delito_date >= ?
            AND h.fecha_delito_date <= ?
        `;

        const params = [fechaDesde, fechaHasta];

        query += `
            AND (
                -- Sin identificador válido
                (h.nro_imagen_sumario IS NULL OR h.nro_imagen_sumario = '')
                AND (h.id_allanamiento IS NULL OR h.id_allanamiento = '')
                OR
                -- Sumario con formato incorrecto (excepto los válidos)
                (h.nro_imagen_sumario IS NOT NULL AND h.nro_imagen_sumario != '' AND
                    UPPER(h.nro_imagen_sumario) NOT LIKE 'D-%'
                    AND UPPER(h.nro_imagen_sumario) NOT LIKE 'A-%'
                    AND UPPER(h.nro_imagen_sumario) NOT LIKE 'EXCEL%'
                    AND UPPER(h.nro_imagen_sumario) NOT LIKE 'MEMORANDUM%'
                    AND UPPER(h.nro_imagen_sumario) NOT LIKE 'IMG.%'
                )
                OR
                -- Allanamiento con formato incorrecto
                (h.id_allanamiento IS NOT NULL AND h.id_allanamiento != ''
                    AND h.id_allanamiento != h.nro_imagen_sumario
                    AND UPPER(h.id_allanamiento) NOT LIKE 'A-%'
                    AND UPPER(h.id_allanamiento) NOT LIKE 'EXCEL%'
                    AND UPPER(h.id_allanamiento) NOT LIKE 'MEMORANDUM%'
                    AND UPPER(h.id_allanamiento) NOT LIKE 'IMG.A-%'
                )
                OR
                -- Sin fecha
                h.fecha_delito IS NULL OR h.fecha_delito = ''
            )
            ORDER BY h.fecha_delito_date DESC, h.fecha_registro DESC
        `;

        const [erroresBasicos] = await db.execute(query, params);

        // Query para todos los registros con mismo filtro de fecha para validaciones adicionales
        let queryTodos = `
            SELECT h.*, c.nombre AS nombre_comisaria, r.nombre AS nombre_regional
            FROM hechos_qgis h
            LEFT JOIN comisarias c ON h.id_comisaria = c.id
            LEFT JOIN regionales r ON c.id_regional = r.id_regional
            WHERE h.activo_en_dbf = 1
            AND (h.editado_manualmente IS NULL OR h.editado_manualmente = 0)
            AND h.fecha_delito_date >= ?
            AND h.fecha_delito_date <= ?
            ORDER BY h.fecha_delito_date DESC, h.fecha_registro DESC
        `;
        const paramsTodos = [fechaDesde, fechaHasta];

        const [todosRegistros] = await db.execute(queryTodos, paramsTodos);

        // Validar delito-modus, franja horaria, elemento sustraído, arma en robo agravado, lugar-detalle
        const erroresAdicionales = todosRegistros.filter(reg => {
            const tieneErrorDelitoModus = esDelitoModusInvalido(reg.delito_cometido, reg.modus_operandi);
            const tieneErrorFranja = reg.hora_delito && reg.franja_horaria &&
                esFranjaHorariaInvalida(reg.hora_delito, reg.franja_horaria);
            const tieneErrorElemento = esElementoSustraidoInvalido(reg.delito_cometido, reg.modus_operandi, reg.elemento_sustraido);
            const tieneErrorArma = esArmaInvalidaEnRoboAgravado(reg.delito_cometido, reg.arma_utilizada);
            const tieneErrorLugarDetalle = esLugarDetalleLugarInvalido(reg.lugar_hecho, reg.detalle_lugar);
            return tieneErrorDelitoModus || tieneErrorFranja || tieneErrorElemento || tieneErrorArma || tieneErrorLugarDetalle;
        });

        // Combinar errores (evitando duplicados por id)
        const erroresMap = new Map();
        [...erroresBasicos, ...erroresAdicionales].forEach(error => {
            if (!erroresMap.has(error.id)) {
                // Determinar tipo(s) de error
                const tiposError = [];

                // Error de identificador
                if ((!error.nro_imagen_sumario || error.nro_imagen_sumario === '') &&
                    (!error.id_allanamiento || error.id_allanamiento === '')) {
                    tiposError.push('Sin identificador');
                } else {
                    if (error.nro_imagen_sumario && error.nro_imagen_sumario !== '') {
                        const sumarioUpper = error.nro_imagen_sumario.toUpperCase();
                        if (!sumarioUpper.startsWith('D-') && !sumarioUpper.startsWith('A-') &&
                            !sumarioUpper.startsWith('EXCEL') && !sumarioUpper.startsWith('MEMORANDUM') &&
                            !sumarioUpper.startsWith('IMG.')) {
                            tiposError.push('Formato sumario inválido');
                        }
                    }
                    if (error.id_allanamiento && error.id_allanamiento !== '' &&
                        error.id_allanamiento !== error.nro_imagen_sumario) {
                        const allaUpper = error.id_allanamiento.toUpperCase();
                        if (!allaUpper.startsWith('A-') && !allaUpper.startsWith('EXCEL') &&
                            !allaUpper.startsWith('MEMORANDUM') && !allaUpper.startsWith('IMG.A')) {
                            tiposError.push('Formato allanamiento inválido');
                        }
                    }
                }

                // Error de fecha
                if (!error.fecha_delito || error.fecha_delito === '') {
                    tiposError.push('Sin fecha');
                }

                // Error de delito-modus
                if (esDelitoModusInvalido(error.delito_cometido, error.modus_operandi)) {
                    if (!error.delito_cometido || error.delito_cometido.trim() === '' || error.delito_cometido.toUpperCase().trim() === 'N/A') {
                        tiposError.push('Delito vacío o inválido');
                    } else if (!error.modus_operandi || error.modus_operandi.trim() === '' || error.modus_operandi.toUpperCase().trim() === 'N/A') {
                        tiposError.push('Modus operandi vacío o inválido');
                    } else {
                        tiposError.push(`Combinación delito-modus inválida: "${error.delito_cometido}" - "${error.modus_operandi}"`);
                    }
                }

                // Error de franja horaria
                if (error.hora_delito && error.franja_horaria &&
                    esFranjaHorariaInvalida(error.hora_delito, error.franja_horaria)) {
                    tiposError.push(`Franja horaria incorrecta: "${error.franja_horaria}" no corresponde a hora "${error.hora_delito}"`);
                }

                // Error de elemento sustraído
                if (esElementoSustraidoInvalido(error.delito_cometido, error.modus_operandi, error.elemento_sustraido)) {
                    tiposError.push(`Elemento sustraído inválido para "${error.delito_cometido}" - "${error.modus_operandi}"`);
                }

                // Error de arma en robo agravado
                if (esArmaInvalidaEnRoboAgravado(error.delito_cometido, error.arma_utilizada)) {
                    tiposError.push(`Arma inválida para robo agravado: "${error.arma_utilizada}"`);
                }

                // Error de lugar-detalle
                if (esLugarDetalleLugarInvalido(error.lugar_hecho, error.detalle_lugar)) {
                    tiposError.push(`Clasificación del lugar incorrecta: "${error.detalle_lugar}" no corresponde a "${error.lugar_hecho}"`);
                }

                error.tipo_error = tiposError.join(', ');
                error.nombre_comisaria = error.nombre_comisaria || 'Comisaría desconocida';
                error.nombre_regional = error.nombre_regional || 'Regional desconocida';
                erroresMap.set(error.id, error);
            }
        });

        const errores = Array.from(erroresMap.values());
        console.log(`📊 Encontrados ${errores.length} errores de carga desde ${fechaDesde} hasta ${fechaHasta}`);

        res.json({
            errores,
            total: errores.length,
            fecha_desde: fechaDesde,
            fecha_hasta: fechaHasta
        });
    } catch (error) {
        console.error('Error obteniendo errores globales:', error);
        res.status(500).json({ error: 'Error obteniendo errores globales' });
    }
});

// Actualizar un registro (solo filtradores y admins)
router.put('/:id', authMiddleware, checkRole('filtrador', 'admin'), async (req, res) => {
    try {
        const { id } = req.params;
        const {
            nro_imagen_sumario,
            fecha_delito,
            hora_delito,
            franja_horaria,
            delito_cometido,
            modus_operandi,
            lugar_hecho,
            direccion_hecho,
            detalle_lugar,
            arma_utilizada,
            elemento_sustraido,
            hecho_resuelto
        } = req.body;

        await db.execute(
            `UPDATE hechos_qgis SET 
                nro_imagen_sumario = ?,
                fecha_delito = ?,
                hora_delito = ?,
                franja_horaria = ?,
                delito_cometido = ?,
                modus_operandi = ?,
                lugar_hecho = ?,
                direccion_hecho = ?,
                detalle_lugar = ?,
                arma_utilizada = ?,
                elemento_sustraido = ?,
                hecho_resuelto = ?,
                editado_manualmente = 1
            WHERE id = ?`,
            [
                nro_imagen_sumario,
                fecha_delito,
                hora_delito,
                franja_horaria,
                delito_cometido,
                modus_operandi,
                lugar_hecho,
                direccion_hecho,
                detalle_lugar,
                arma_utilizada,
                elemento_sustraido,
                hecho_resuelto,
                id
            ]
        );

        res.json({ success: true, message: 'Registro actualizado correctamente' });
    } catch (error) {
        console.error('Error actualizando registro:', error);
        res.status(500).json({ error: 'Error actualizando registro' });
    }
});

// Actualizar múltiples registros en batch (solo filtradores y admins)
router.post('/batch-update', authMiddleware, checkRole('filtrador', 'admin'), async (req, res) => {
    try {
        const { registros } = req.body;
        
        if (!registros || !Array.isArray(registros) || registros.length === 0) {
            return res.status(400).json({ error: 'Se requiere un array de registros' });
        }

        console.log(`Actualizando ${registros.length} registros...`);

        // Función para convertir fecha a formato correcto según el campo
        const convertirFechaTexto = (fecha) => {
            if (!fecha) return null;
            
            // Si ya está en formato texto correcto, devolverla
            if (typeof fecha === 'string' && /^(lunes|martes|miércoles|jueves|viernes|sábado|domingo)/.test(fecha.toLowerCase())) {
                return fecha;
            }
            
            // Si es formato ISO, convertir a texto con día
            if (typeof fecha === 'string' && (fecha.includes('T') || fecha.includes('Z'))) {
                const date = new Date(fecha);
                const dias = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
                const nombreDia = dias[date.getDay()];
                const dia = String(date.getDate()).padStart(2, '0');
                const mes = String(date.getMonth() + 1).padStart(2, '0');
                const anio = date.getFullYear();
                return `${nombreDia} ${dia}-${mes}-${anio}`;
            }
            
            return fecha;
        };

        const convertirFechaDate = (fecha) => {
            if (!fecha) return null;
            
            // Si ya está en formato YYYY-MM-DD, devolverla
            if (typeof fecha === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
                return fecha;
            }
            
            // Si es formato ISO completo, extraer solo la fecha
            if (typeof fecha === 'string' && (fecha.includes('T') || fecha.includes('Z'))) {
                return fecha.split('T')[0];
            }
            
            // Si es formato texto "domingo 02-02-2025", convertir a YYYY-MM-DD
            if (typeof fecha === 'string') {
                const match = fecha.match(/(\d{1,2})-(\d{1,2})-(\d{4})/);
                if (match) {
                    const dia = match[1].padStart(2, '0');
                    const mes = match[2].padStart(2, '0');
                    const anio = match[3];
                    return `${anio}-${mes}-${dia}`;
                }
            }
            
            return fecha;
        };

        // Actualizar cada registro
        try {
            for (const registro of registros) {
                const {
                    id,
                    nro_imagen_sumario,
                    id_allanamiento,
                    fecha_delito,
                    fecha_delito_date,
                    hora_delito,
                    franja_horaria,
                    delito_cometido,
                    modus_operandi,
                    lugar_hecho,
                    direccion_hecho,
                    detalle_lugar,
                    arma_utilizada,
                    elemento_sustraido,
                    hecho_resuelto
                } = registro;

                // Convertir fechas al formato correcto
                const fechaDelitoFinal = convertirFechaTexto(fecha_delito);
                const fechaDelitoDateFinal = convertirFechaDate(fecha_delito_date);

                console.log(`Actualizando registro ID ${id}:`, {
                    nro_imagen_sumario,
                    fecha_delito: fechaDelitoFinal,
                    fecha_delito_date: fechaDelitoDateFinal
                });

                await db.execute(
                    `UPDATE hechos_qgis SET 
                        nro_imagen_sumario = ?,
                        id_allanamiento = ?,
                        fecha_delito = ?,
                        fecha_delito_date = ?,
                        hora_delito = ?,
                        franja_horaria = ?,
                        delito_cometido = ?,
                        modus_operandi = ?,
                        lugar_hecho = ?,
                        direccion_hecho = ?,
                        detalle_lugar = ?,
                        arma_utilizada = ?,
                        elemento_sustraido = ?,
                        hecho_resuelto = ?,
                        editado_manualmente = 1
                    WHERE id = ?`,
                    [
                        nro_imagen_sumario || null,
                        id_allanamiento || null,
                        fechaDelitoFinal || null,
                        fechaDelitoDateFinal || null,
                        hora_delito || null,
                        franja_horaria || null,
                        delito_cometido || null,
                        modus_operandi || null,
                        lugar_hecho || null,
                        direccion_hecho || null,
                        detalle_lugar || null,
                        arma_utilizada || null,
                        elemento_sustraido || null,
                        hecho_resuelto || null,
                        id
                    ]
                );
            }

            console.log('✅ Todos los registros actualizados correctamente');
            res.json({ 
                success: true, 
                message: `${registros.length} registro(s) actualizado(s) correctamente` 
            });
        } catch (error) {
            console.error('❌ Error en actualización individual:', error);
            throw error;
        }
    } catch (error) {
        console.error('Error en actualización batch:', error);
        res.status(500).json({ error: 'Error actualizando registros' });
    }
});

// Borrado lógico de un registro (solo filtradores y admins)
router.delete('/:id', authMiddleware, checkRole('filtrador', 'admin'), async (req, res) => {
    try {
        const { id } = req.params;

        // Marcar como inactivo y editado manualmente para que no se vuelva a sincronizar
        await db.execute(
            `UPDATE hechos_qgis SET 
                activo_en_dbf = 0,
                editado_manualmente = 1
            WHERE id = ?`,
            [id]
        );

        res.json({ success: true, message: 'Registro eliminado correctamente' });
    } catch (error) {
        console.error('Error eliminando registro:', error);
        res.status(500).json({ error: 'Error eliminando registro' });
    }
});

// Obtener estadísticas de una comisaría
router.get('/:id_comisaria/estadisticas', authMiddleware, async (req, res) => {
    try {
        const { id_comisaria } = req.params;

        const [stats] = await db.execute(
            `SELECT 
                COUNT(*) as total,
                -- Denuncias: solo D- o IMG.D- en nro_imagen_sumario SIN id_allanamiento Y no de 2024
                SUM(CASE WHEN 
                    (UPPER(nro_imagen_sumario) LIKE 'D-%' OR UPPER(nro_imagen_sumario) LIKE 'IMG.D%')
                    AND (id_allanamiento IS NULL OR id_allanamiento = '')
                    AND nro_imagen_sumario NOT LIKE '%/2024'
                    AND nro_imagen_sumario NOT LIKE '%-2024'
                    THEN 1 ELSE 0 END) as denuncias,
                -- Procedimientos: cuenta cada campo por separado (sumario + allanamiento) Y no de 2024
                -- TAMBIÉN cuenta registros con D- en sumario pero que tienen allanamiento
                (SUM(CASE WHEN 
                    (UPPER(nro_imagen_sumario) LIKE 'A-%' OR UPPER(nro_imagen_sumario) LIKE 'IMG.A%' 
                    OR UPPER(nro_imagen_sumario) LIKE 'EXCEL%' OR UPPER(nro_imagen_sumario) LIKE 'MEMORANDUM%')
                    AND nro_imagen_sumario NOT LIKE '%/2024'
                    AND nro_imagen_sumario NOT LIKE '%-2024'
                    THEN 1 ELSE 0 END) +
                SUM(CASE WHEN 
                    id_allanamiento IS NOT NULL AND id_allanamiento != ''
                    AND (UPPER(id_allanamiento) LIKE 'A-%' OR UPPER(id_allanamiento) LIKE 'IMG.A%' 
                         OR UPPER(id_allanamiento) LIKE 'EXCEL%' OR UPPER(id_allanamiento) LIKE 'MEMORANDUM%')
                    AND id_allanamiento NOT LIKE '%/2024'
                    AND id_allanamiento NOT LIKE '%-2024'
                    THEN 1 ELSE 0 END)) as procedimientos,
                -- Otros delitos: no son HURTO ni ROBO Y no son de 2024
                SUM(CASE WHEN 
                    delito_cometido IS NOT NULL AND delito_cometido != ''
                    AND UPPER(delito_cometido) NOT LIKE '%HURTO%' 
                    AND UPPER(delito_cometido) NOT LIKE '%ROBO%'
                    AND nro_imagen_sumario NOT LIKE '%/2024'
                    AND nro_imagen_sumario NOT LIKE '%-2024'
                    AND (id_allanamiento IS NULL OR (id_allanamiento NOT LIKE '%/2024' AND id_allanamiento NOT LIKE '%-2024'))
                    THEN 1 ELSE 0 END) as otros,
                SUM(CASE WHEN UPPER(TRIM(hecho_resuelto)) = 'SI' THEN 1 ELSE 0 END) as resueltos_si,
                SUM(CASE WHEN UPPER(TRIM(hecho_resuelto)) = 'PARCIALMENTE' THEN 1 ELSE 0 END) as resueltos_parcialmente,
                -- Sin identificador válido
                SUM(CASE WHEN 
                    (nro_imagen_sumario IS NULL OR nro_imagen_sumario = '') 
                    AND (id_allanamiento IS NULL OR id_allanamiento = '')
                    THEN 1 ELSE 0 END) as errores_sin_identificador,
                -- Sumario con formato incorrecto
                SUM(CASE WHEN 
                    nro_imagen_sumario IS NOT NULL AND nro_imagen_sumario != '' AND
                    UPPER(nro_imagen_sumario) NOT LIKE 'D-%' 
                    AND UPPER(nro_imagen_sumario) NOT LIKE 'A-%' 
                    AND UPPER(nro_imagen_sumario) NOT LIKE 'EXCEL%' 
                    AND UPPER(nro_imagen_sumario) NOT LIKE 'MEMORANDUM%'
                    AND UPPER(nro_imagen_sumario) NOT LIKE 'IMG.D%'
                    AND UPPER(nro_imagen_sumario) NOT LIKE 'IMG.A%'
                    THEN 1 ELSE 0 END) as errores_formato_sumario,
                -- Sin fecha
                SUM(CASE WHEN 
                    fecha_delito IS NULL OR fecha_delito = ''
                    THEN 1 ELSE 0 END) as errores_sin_fecha
            FROM hechos_qgis 
            WHERE id_comisaria = ? AND activo_en_dbf = 1
            AND (editado_manualmente IS NULL OR editado_manualmente = 0)`,
            [id_comisaria]
        );

        // Ahora obtener registros con delito-modus, franja horaria, elemento sustraído, arma, lugar-detalle, allanamiento y año 2024 inválidos
        const [registrosValidacion] = await db.execute(
            `SELECT delito_cometido, modus_operandi, hora_delito, franja_horaria, elemento_sustraido, arma_utilizada, lugar_hecho, detalle_lugar, id_allanamiento, nro_imagen_sumario
             FROM hechos_qgis 
             WHERE id_comisaria = ? AND activo_en_dbf = 1
             AND (editado_manualmente IS NULL OR editado_manualmente = 0)`,
            [id_comisaria]
        );

        let erroresDelitoModus = 0;
        let erroresFranjaHoraria = 0;
        let erroresElementoSustraido = 0;
        let erroresArmaRoboAgravado = 0;
        let erroresLugarDetalle = 0;
        let erroresAllanamientoIncorrecto = 0;
        let erroresAnio2024 = 0;
        
        registrosValidacion.forEach(reg => {
            // Verificar delito-modus
            if (esDelitoModusInvalido(reg.delito_cometido, reg.modus_operandi)) {
                erroresDelitoModus++;
            }
            
            // Verificar franja horaria
            if (reg.hora_delito && reg.franja_horaria && 
                esFranjaHorariaInvalida(reg.hora_delito, reg.franja_horaria)) {
                erroresFranjaHoraria++;
            }
            
            // Verificar elemento sustraído
            if (esElementoSustraidoInvalido(reg.delito_cometido, reg.modus_operandi, reg.elemento_sustraido)) {
                erroresElementoSustraido++;
            }
            
            // Verificar arma en robo agravado
            if (esArmaInvalidaEnRoboAgravado(reg.delito_cometido, reg.arma_utilizada)) {
                erroresArmaRoboAgravado++;
            }
            
            // Verificar lugar-detalle
            if (esLugarDetalleLugarInvalido(reg.lugar_hecho, reg.detalle_lugar)) {
                erroresLugarDetalle++;
            }
            
            // Verificar allanamiento incorrecto
            if (reg.id_allanamiento && reg.id_allanamiento.trim() !== '' && 
                reg.id_allanamiento !== reg.nro_imagen_sumario) {
                const allanamientoUpper = reg.id_allanamiento.toUpperCase();
                if (!allanamientoUpper.startsWith('A-') && 
                    !allanamientoUpper.startsWith('EXCEL') && 
                    !allanamientoUpper.startsWith('MEMORANDUM') && 
                    !allanamientoUpper.startsWith('IMG.A')) {
                    erroresAllanamientoIncorrecto++;
                }
            }
            
            // Verificar año 2024
            const tieneAnio2024 = (reg.nro_imagen_sumario && (reg.nro_imagen_sumario.endsWith('/2024') || reg.nro_imagen_sumario.endsWith('-2024'))) ||
                                 (reg.id_allanamiento && (reg.id_allanamiento.endsWith('/2024') || reg.id_allanamiento.endsWith('-2024')));
            if (tieneAnio2024) {
                erroresAnio2024++;
            }
        });

        // Sumar TODOS los errores (un registro puede tener múltiples errores)
        const totalErrores = 
            Number(stats[0].errores_sin_identificador) +
            Number(stats[0].errores_formato_sumario) +
            Number(stats[0].errores_sin_fecha) +
            erroresDelitoModus + 
            erroresFranjaHoraria + 
            erroresElementoSustraido + 
            erroresArmaRoboAgravado + 
            erroresLugarDetalle + 
            erroresAllanamientoIncorrecto +
            erroresAnio2024;
        
        const resultado = {
            ...stats[0],
            errores: totalErrores,
            errores_sin_identificador: Number(stats[0].errores_sin_identificador),
            errores_formato_sumario: Number(stats[0].errores_formato_sumario),
            errores_sin_fecha: Number(stats[0].errores_sin_fecha),
            errores_delito_modus: erroresDelitoModus,
            errores_franja_horaria: erroresFranjaHoraria,
            errores_elemento_sustraido: erroresElementoSustraido,
            errores_arma_robo_agravado: erroresArmaRoboAgravado,
            errores_lugar_detalle: erroresLugarDetalle,
            errores_allanamiento_incorrecto: erroresAllanamientoIncorrecto,
            errores_anio_2024: erroresAnio2024
        };

        res.json(resultado);
    } catch (error) {
        console.error('Error obteniendo estadísticas:', error);
        res.status(500).json({ error: 'Error obteniendo estadísticas' });
    }
});

// Generar PDF de errores por comisaría (solo filtradores y admins)
router.get('/:id_comisaria/errores/pdf', authMiddleware, checkRole('filtrador', 'admin'), async (req, res) => {
    try {
        const { id_comisaria } = req.params;
        const PDFDocument = require('pdfkit');
        
        // Obtener información de la comisaría
        const [comisariaInfo] = await db.execute(
            `SELECT c.nombre, c.region, r.nombre_regional 
             FROM comisarias c 
             LEFT JOIN regionales r ON c.id_regional = r.id_regional 
             WHERE c.id = ?`,
            [id_comisaria]
        );
        
        if (comisariaInfo.length === 0) {
            return res.status(404).json({ error: 'Comisaría no encontrada' });
        }
        
        const comisaria = comisariaInfo[0];
        
        // Obtener errores básicos
        const [erroresBasicos] = await db.execute(
            `SELECT * FROM hechos_qgis 
             WHERE id_comisaria = ? 
             AND activo_en_dbf = 1
             AND (editado_manualmente IS NULL OR editado_manualmente = 0)
             AND (
                (nro_imagen_sumario IS NULL OR nro_imagen_sumario = '') 
                AND (id_allanamiento IS NULL OR id_allanamiento = '')
                OR
                (nro_imagen_sumario IS NOT NULL AND nro_imagen_sumario != '' AND
                    UPPER(nro_imagen_sumario) NOT LIKE 'D-%' 
                    AND UPPER(nro_imagen_sumario) NOT LIKE 'A-%' 
                    AND UPPER(nro_imagen_sumario) NOT LIKE 'EXCEL%' 
                    AND UPPER(nro_imagen_sumario) NOT LIKE 'MEMORANDUM%'
                    AND UPPER(nro_imagen_sumario) NOT LIKE 'IMG.%'
                )
                OR
                (id_allanamiento IS NOT NULL AND id_allanamiento != '' 
                    AND id_allanamiento != nro_imagen_sumario
                    AND UPPER(id_allanamiento) NOT LIKE 'A-%' 
                    AND UPPER(id_allanamiento) NOT LIKE 'EXCEL%' 
                    AND UPPER(id_allanamiento) NOT LIKE 'MEMORANDUM%'
                    AND UPPER(id_allanamiento) NOT LIKE 'IMG.A-%'
                )
                OR
                fecha_delito IS NULL OR fecha_delito = ''
             )
             ORDER BY fecha_registro DESC`,
            [id_comisaria]
        );
        
        // Obtener todos los registros para validaciones adicionales
        const [todosRegistros] = await db.execute(
            `SELECT * FROM hechos_qgis 
             WHERE id_comisaria = ? AND activo_en_dbf = 1 
             AND (editado_manualmente IS NULL OR editado_manualmente = 0)
             ORDER BY fecha_registro DESC`,
            [id_comisaria]
        );
        
        // Validar errores adicionales
        const erroresAdicionales = todosRegistros.filter(reg => {
            const tieneErrorDelitoModus = esDelitoModusInvalido(reg.delito_cometido, reg.modus_operandi);
            const tieneErrorFranja = reg.hora_delito && reg.franja_horaria && 
                esFranjaHorariaInvalida(reg.hora_delito, reg.franja_horaria);
            const tieneErrorElemento = esElementoSustraidoInvalido(reg.delito_cometido, reg.modus_operandi, reg.elemento_sustraido);
            const tieneErrorArma = esArmaInvalidaEnRoboAgravado(reg.delito_cometido, reg.arma_utilizada);
            const tieneErrorLugarDetalle = esLugarDetalleLugarInvalido(reg.lugar_hecho, reg.detalle_lugar);
            return tieneErrorDelitoModus || tieneErrorFranja || tieneErrorElemento || tieneErrorArma || tieneErrorLugarDetalle;
        });
        
        // Combinar errores
        const erroresMap = new Map();
        [...erroresBasicos, ...erroresAdicionales].forEach(error => {
            if (!erroresMap.has(error.id)) {
                // Determinar tipos de error
                const tiposError = [];
                
                if ((!error.nro_imagen_sumario || error.nro_imagen_sumario === '') && 
                    (!error.id_allanamiento || error.id_allanamiento === '')) {
                    tiposError.push('Sin identificador');
                } else {
                    if (error.nro_imagen_sumario && error.nro_imagen_sumario !== '') {
                        const sumarioUpper = error.nro_imagen_sumario.toUpperCase();
                        if (!sumarioUpper.startsWith('D-') && !sumarioUpper.startsWith('A-') && 
                            !sumarioUpper.startsWith('EXCEL') && !sumarioUpper.startsWith('MEMORANDUM') && 
                            !sumarioUpper.startsWith('IMG.')) {
                            tiposError.push('Formato sumario inválido');
                        }
                    }
                    if (error.id_allanamiento && error.id_allanamiento !== '' && 
                        error.id_allanamiento !== error.nro_imagen_sumario) {
                        const allaUpper = error.id_allanamiento.toUpperCase();
                        if (!allaUpper.startsWith('A-') && !allaUpper.startsWith('EXCEL') && 
                            !allaUpper.startsWith('MEMORANDUM') && !allaUpper.startsWith('IMG.A')) {
                            tiposError.push('Formato allanamiento inválido');
                        }
                    }
                }
                
                if (!error.fecha_delito || error.fecha_delito === '') {
                    tiposError.push('Sin fecha');
                }
                
                if (esDelitoModusInvalido(error.delito_cometido, error.modus_operandi)) {
                    if (!error.delito_cometido || error.delito_cometido.trim() === '' || error.delito_cometido.toUpperCase().trim() === 'N/A') {
                        tiposError.push('Delito vacío o inválido');
                    } else if (!error.modus_operandi || error.modus_operandi.trim() === '' || error.modus_operandi.toUpperCase().trim() === 'N/A') {
                        tiposError.push('Modus operandi vacío o inválido');
                    } else {
                        tiposError.push('Delito-Modus incompatible');
                    }
                }
                
                if (error.hora_delito && error.franja_horaria && 
                    esFranjaHorariaInvalida(error.hora_delito, error.franja_horaria)) {
                    tiposError.push('Franja horaria incorrecta');
                }
                
                if (esElementoSustraidoInvalido(error.delito_cometido, error.modus_operandi, error.elemento_sustraido)) {
                    tiposError.push('Elemento sustraído incorrecto');
                }
                
                if (esArmaInvalidaEnRoboAgravado(error.delito_cometido, error.arma_utilizada)) {
                    tiposError.push('Arma no declarada en Robo Agravado');
                }
                
                if (esLugarDetalleLugarInvalido(error.lugar_hecho, error.detalle_lugar)) {
                    if (error.detalle_lugar === '#NO_CONSTA' || error.detalle_lugar === '#OTRO') {
                        tiposError.push(`Detalle del lugar incorrecto: "${error.detalle_lugar}" no permitido`);
                    } else if (error.lugar_hecho === '#NO_CONSTA' || error.lugar_hecho === '#OTRO') {
                        tiposError.push(`Lugar del hecho incorrecto: "${error.lugar_hecho}" no permitido`);
                    } else {
                        tiposError.push(`Clasificación del lugar incorrecta: "${error.detalle_lugar}" no corresponde a "${error.lugar_hecho}"`);
                    }
                }
                
                error.tipo_error = tiposError.join(', ');
                erroresMap.set(error.id, error);
            }
        });
        
        const errores = Array.from(erroresMap.values());
        
        // Crear PDF
        const doc = new PDFDocument({ margin: 50, size: 'A4' });
        
        // Configurar headers para descarga
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=Errores_${comisaria.nombre.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`);
        
        doc.pipe(res);
        
        // Título
        doc.fontSize(18).font('Helvetica-Bold').text('REPORTE DE ERRORES DE CARGA', { align: 'center' });
        doc.moveDown(0.5);
        doc.fontSize(12).font('Helvetica').text(`Comisaría: ${comisaria.nombre}`, { align: 'center' });
        doc.text(`Región: ${comisaria.region || ''}`, { align: 'center' });
        doc.text(`Fecha: ${new Date().toLocaleDateString('es-AR')}`, { align: 'center' });
        doc.text(`Total de errores: ${errores.length}`, { align: 'center' });
        doc.moveDown(2);
        
        if (errores.length === 0) {
            doc.fontSize(14).text('No hay errores registrados en esta comisaría.', { align: 'center' });
        } else {
            // Listar errores
            errores.forEach((error, index) => {
                // Verificar si necesitamos nueva página
                if (doc.y > 700) {
                    doc.addPage();
                }
                
                // Número de error
                doc.fontSize(10).font('Helvetica-Bold');
                doc.text(`${index + 1}.`, { continued: true });
                
                // Sumario si existe
                if (error.nro_imagen_sumario) {
                    doc.text(` ${error.nro_imagen_sumario}`, { continued: false });
                } else if (!error.id_allanamiento) {
                    doc.text(' Sin identificador', { continued: false });
                }
                
                // Allanamiento en negrita debajo (si existe y es diferente al sumario)
                if (error.id_allanamiento && error.id_allanamiento !== error.nro_imagen_sumario) {
                    doc.text(`   ${error.id_allanamiento}`, { continued: false });
                }
                
                doc.fontSize(9).font('Helvetica');
                doc.fillColor('red').text(`   Errores: ${error.tipo_error}`, { continued: false });
                doc.fillColor('black');
            
                if (error.fecha_delito) doc.text(`   Fecha: ${error.fecha_delito}`);
                if (error.hora_delito) doc.text(`   Hora: ${error.hora_delito}`);
                if (error.franja_horaria) doc.text(`   Franja: ${error.franja_horaria}`);
                if (error.delito_cometido) doc.text(`   Delito: ${error.delito_cometido}`);
                if (error.modus_operandi) doc.text(`   Modus: ${error.modus_operandi}`);
                if (error.lugar_hecho) doc.text(`   Lugar: ${error.lugar_hecho}`);
                if (error.arma_utilizada) doc.text(`   Arma: ${error.arma_utilizada}`);
                if (error.elemento_sustraido) doc.text(`   Elemento: ${error.elemento_sustraido}`);
                
                doc.moveDown(0.5);
                doc.strokeColor('#cccccc').moveTo(50, doc.y).lineTo(550, doc.y).stroke();
                doc.moveDown(0.5);
            });
        }
        
        // Footer
        doc.fontSize(8).fillColor('gray');
        doc.text(`Generado el ${new Date().toLocaleString('es-AR')}`, 50, doc.page.height - 50, { align: 'center' });
        
        doc.end();
        
    } catch (error) {
        console.error('Error generando PDF:', error);
        res.status(500).json({ error: 'Error generando PDF de errores' });
    }
});

// Endpoint para emitir notificaciones de nuevos hechos sincronizados
// 🔧 Sin autenticación para permitir que scripts internos notifiquen
router.post('/notificar-nuevos-hechos', async (req, res) => {
    try {
        const { hechos } = req.body;
        
        if (!hechos || !Array.isArray(hechos) || hechos.length === 0) {
            return res.status(400).json({ error: 'Se requieren hechos para notificar' });
        }
        
        // Obtener instancia de Socket.IO
        const io = req.app.get('io');
        
        // Emitir evento a todos los clientes conectados
        io.emit('nuevos-hechos', { hechos });
        
        console.log(`✅ Notificación emitida para ${hechos.length} nuevos hechos`);
        
        res.json({ 
            success: true, 
            message: `Notificación enviada para ${hechos.length} hechos` 
        });
        
    } catch (error) {
        console.error('Error emitiendo notificación:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// Endpoint para obtener notificaciones no leídas (carga inicial)
router.get('/notificaciones-pendientes', async (req, res) => {
    try {
        const conn = await db.getConnection();
        
        // Obtener todos los hechos que NO han sido marcados como leídos
        const [hechos] = await conn.execute(`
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
                h.fecha_registro,
                h.hora_delito,
                h.franja_horaria,
                h.direccion_hecho,
                h.lugar_hecho,
                h.detalle_lugar,
                h.elemento_sustraido,
                h.arma_utilizada,
                h.hecho_resuelto,
                h.resuelto_por,
                h.reseña_hecho,
                h.editado_manualmente,
                h.categoria_especial,
                h.notificacion_leida,
                COALESCE(c.nombre, h.categoria_especial) as comisaria_nombre
            FROM hechos_qgis h
            LEFT JOIN comisarias c ON h.id_comisaria = c.id
            WHERE h.notificacion_leida IS NULL
            AND h.coord_x IS NOT NULL
            AND h.coord_y IS NOT NULL
            AND h.activo_en_dbf = 1
            ORDER BY h.fecha_delito_date DESC, h.hora_delito DESC
            LIMIT 50
        `);
        
        conn.release();
        
        // Convertir a GeoJSON
        const notificacionesGeoJSON = hechos.map(hecho => ({
            type: 'Feature',
            geometry: {
                type: 'Point',
                coordinates: [parseFloat(hecho.coord_x), parseFloat(hecho.coord_y)]
            },
            properties: {
                id: hecho.id,
                id_comisaria: hecho.id_comisaria,
                nro_imagen_sumario: hecho.nro_imagen_sumario,
                id_allanamiento: hecho.id_allanamiento,
                delito_cometido: hecho.delito_cometido || 'SIN ESPECIFICAR',
                modus_operandi: hecho.modus_operandi || 'SIN ESPECIFICAR',
                fecha_delito: hecho.fecha_delito || new Date().toISOString().split('T')[0],
                fecha_registro: hecho.fecha_registro,
                hora_delito: hecho.hora_delito,
                franja_horaria: hecho.franja_horaria,
                direccion_hecho: hecho.direccion_hecho,
                lugar_hecho: hecho.lugar_hecho,
                detalle_lugar: hecho.detalle_lugar,
                elemento_sustraido: hecho.elemento_sustraido,
                arma_utilizada: hecho.arma_utilizada,
                hecho_resuelto: hecho.hecho_resuelto,
                resuelto_por: hecho.resuelto_por,
                reseña_hecho: hecho.reseña_hecho,
                editado_manualmente: hecho.editado_manualmente,
                categoria_especial: hecho.categoria_especial,
                comisaria_nombre: hecho.comisaria_nombre,
                notificacion_leida: hecho.notificacion_leida
            }
        }));
        
        res.json({ hechos: notificacionesGeoJSON });
        
    } catch (error) {
        console.error('Error obteniendo notificaciones pendientes:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// Endpoint para marcar notificaciones como leídas
// Se ejecuta cuando el usuario hace clic en una notificación o la marca como leída
router.post('/marcar-notificacion-leida', async (req, res) => {
    try {
        const { id_hecho, usuario } = req.body;
        
        if (!id_hecho) {
            return res.status(400).json({ error: 'Se requiere id_hecho' });
        }
        
        // Actualizar estado en la BD
        await db.execute(
            'UPDATE hechos_qgis SET notificacion_leida = NOW() WHERE id = ?',
            [id_hecho]
        );
        
        // Registrar en tabla de auditoría
        await db.execute(
            'INSERT INTO hechos_notificaciones_leidas (id_hecho, usuario, fecha_lectura) VALUES (?, ?, NOW())',
            [id_hecho, usuario || 'sistema']
        );
        
        console.log(`✅ Notificación marcada como leída - Hecho: ${id_hecho}`);
        
        res.json({ 
            success: true, 
            message: 'Notificación marcada como leída' 
        });
        
    } catch (error) {
        console.error('Error marcando notificación como leída:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// Endpoint para marcar todas las notificaciones como leídas
router.post('/marcar-todas-notificaciones-leidas', async (req, res) => {
    try {
        const { usuario } = req.body;
        
        // Obtener ids de notificaciones no leídas
        const [rows] = await db.execute(
            'SELECT id FROM hechos_qgis WHERE notificacion_leida IS NULL'
        );
        
        if (rows.length === 0) {
            return res.json({ success: true, message: 'No hay notificaciones no leídas' });
        }
        
        const ids = rows.map(r => r.id);
        
        // Actualizar estado en la BD
        await db.execute(
            'UPDATE hechos_qgis SET notificacion_leida = NOW() WHERE notificacion_leida IS NULL'
        );
        
        // Registrar en tabla de auditoría para cada una
        const values = ids.map(id => `(${id}, '${usuario || 'sistema'}', NOW())`).join(', ');
        await db.execute(
            `INSERT INTO hechos_notificaciones_leidas (id_hecho, usuario, fecha_lectura) VALUES ${values}`
        );
        
        console.log(`✅ ${ids.length} notificaciones marcadas como leídas`);
        
        res.json({ 
            success: true, 
            message: `${ids.length} notificaciones marcadas como leídas` 
        });
        
    } catch (error) {
        console.error('Error marcando todas las notificaciones como leídas:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// Endpoint para marcar cuando se visualiza en el mapa (hace clic en la notificación)
router.post('/registrar-hecho-visto-mapa', async (req, res) => {
    try {
        const { id_hecho } = req.body;
        
        if (!id_hecho) {
            return res.status(400).json({ error: 'Se requiere id_hecho' });
        }
        
        // Registrar en tabla de auditoría con fecha de visualización en mapa
        await db.execute(
            'INSERT INTO hechos_notificaciones_leidas (id_hecho, usuario, fecha_lectura, fecha_visto_mapa) VALUES (?, ?, NOW(), NOW())',
            [id_hecho, 'visualizacion_mapa']
        );
        
        console.log(`📍 Hecho visualizado en mapa - ID: ${id_hecho}`);
        
        res.json({ 
            success: true, 
            message: 'Visualización registrada' 
        });
        
    } catch (error) {
        console.error('Error registrando visualización en mapa:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// Endpoint para ejecutar notificaciones.js manualmente
router.post('/ejecutar-notificaciones', async (req, res) => {
    try {
        const { spawn } = require('child_process');
        const path = require('path');
        
        console.log('🔄 Ejecutando notificaciones.js...');
        
        // Ejecutar el script en el directorio backend
        const child = spawn('node', ['notificaciones.js'], {
            cwd: path.join(__dirname, '..'),
            stdio: 'pipe'
        });
        
        let output = '';
        let errorOutput = '';
        
        child.stdout.on('data', (data) => {
            output += data.toString();
            console.log('STDOUT:', data.toString());
        });
        
        child.stderr.on('data', (data) => {
            errorOutput += data.toString();
            console.error('STDERR:', data.toString());
        });
        
        child.on('close', (code) => {
            console.log(`✅ Script terminado con código: ${code}`);
            
            if (code === 0) {
                res.json({ 
                    success: true, 
                    message: 'Notificaciones ejecutadas correctamente',
                    output: output.trim()
                });
            } else {
                res.status(500).json({ 
                    success: false, 
                    message: 'Error ejecutando notificaciones',
                    error: errorOutput.trim(),
                    output: output.trim()
                });
            }
        });
        
        child.on('error', (error) => {
            console.error('❌ Error ejecutando script:', error);
            res.status(500).json({ 
                success: false, 
                message: 'Error ejecutando script',
                error: error.message
            });
        });
        
    } catch (error) {
        console.error('Error en endpoint ejecutar-notificaciones:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// Endpoint para ejecutar detectar_errores.js manualmente
router.post('/ejecutar-detectar-errores', async (req, res) => {
    try {
        const { spawn } = require('child_process');
        const path = require('path');

        console.log('🔍 Ejecutando detectar_errores.js...');

        // Ejecutar el script en el directorio backend
        const child = spawn('node', ['detectar_errores.js'], {
            cwd: path.join(__dirname, '..'),
            stdio: 'pipe'
        });

        let output = '';
        let errorOutput = '';

        child.stdout.on('data', (data) => {
            output += data.toString();
            console.log('STDOUT:', data.toString());
        });

        child.stderr.on('data', (data) => {
            errorOutput += data.toString();
            console.error('STDERR:', data.toString());
        });

        child.on('close', (code) => {
            console.log(`✅ Script de errores terminado con código: ${code}`);

            if (code === 0) {
                // Intentar parsear el resultado JSON del script
                try {
                    // Buscar el JSON en el output (última línea que sea JSON válido)
                    const lines = output.trim().split('\n').filter(line => line.trim());
                    let result = null;
                    
                    // Buscar desde la última línea hacia atrás hasta encontrar JSON válido
                    for (let i = lines.length - 1; i >= 0; i--) {
                        try {
                            result = JSON.parse(lines[i]);
                            console.log('✅ JSON encontrado en línea', i + 1);
                            break;
                        } catch (e) {
                            // No es JSON válido, continuar
                        }
                    }
                    
                    if (!result) {
                        throw new Error('No se encontró JSON válido en la salida del script');
                    }

                    // Si hay errores encontrados, emitir notificación por socket
                    if (result.errores && result.errores.length > 0) {
                        const io = req.app.get('io');
                        if (io) {
                            console.log('🔔 Emitiendo notificaciones de errores encontrados');
                            console.log('🔔 Cantidad de errores a emitir:', result.errores.length);
                            console.log('🔔 Primer error de ejemplo:', result.errores[0]);
                            io.emit('nuevos-errores', { 
                                errores: result.errores, 
                                timestamp: new Date() 
                            });
                            console.log('🔔 Evento "nuevos-errores" emitido exitosamente');
                        } else {
                            console.error('❌ No se pudo obtener instancia de Socket.IO');
                        }
                    } else {
                        console.log('ℹ️ No hay errores para emitir');
                    }

                    res.json({ 
                        success: true, 
                        message: 'Detección de errores ejecutada correctamente',
                        errores_encontrados: result.errores_encontrados || 0,
                        output: output.trim()
                    });
                } catch (parseError) {
                    console.error('Error parseando resultado del script:', parseError);
                    console.error('Output completo:', output);
                    res.json({ 
                        success: true, 
                        message: 'Detección de errores ejecutada correctamente',
                        output: output.trim()
                    });
                }
            } else {
                res.status(500).json({ 
                    success: false, 
                    message: 'Error ejecutando detección de errores',
                    error: errorOutput.trim(),
                    output: output.trim()
                });
            }
        });
        
        child.on('error', (error) => {
            console.error('❌ Error ejecutando script:', error);
            res.status(500).json({ 
                success: false, 
                message: 'Error ejecutando script',
                error: error.message
            });
        });
        
    } catch (error) {
        console.error('Error en endpoint ejecutar-detectar-errores:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// POST /api/registros - Crear nuevo registro de hecho
router.post('/', async (req, res) => {
    console.log('POST /api/registros called');
    try {
        const data = req.body;

        // Validaciones básicas
        if (!data.coord_x || !data.coord_y) {
            return res.status(400).json({ error: 'Coordenadas requeridas' });
        }

        if (!data.delito_cometido || !data.modus_operandi) {
            return res.status(400).json({ error: 'Delito y modus operandi requeridos' });
        }

        if (!data.direccion_hecho) {
            return res.status(400).json({ error: 'Dirección del hecho requerida' });
        }

       const procesarArray = (arr) => {
    if (!arr) return null;               // null o undefined -> null
    if (Array.isArray(arr) && arr.length > 0) return arr.join(';'); // array -> string
    if (Array.isArray(arr) && arr.length === 0) return null;       // array vacío -> null
    if (typeof arr === 'string') return arr;  // string -> string
    return null;                         // cualquier otro tipo -> null
};

       // Buscar id_comisaria de manera flexible
let id_comisaria = null;

if (data.dependencia_interviniente) {
    const depOriginal = data.dependencia_interviniente.trim();
    
    // Función para normalizar nombres de dependencias
    const normalizarDependencia = (dep) => {
        return dep
            .toUpperCase()
            .replace(/^COMISARIA\s+/i, '')   // Quitar "Comisaria"
            .replace(/^CRIA\.?\s+/i, '')    // Quitar "Cria."
            .replace(/^DEP\.?\s+/i, '')     // Quitar "Dep."
            .replace(/^DEPENDENCIA\s+/i, '')// Quitar "Dependencia"
            .trim();
    };

    const depNormalizada = normalizarDependencia(depOriginal);

    // 1️⃣ Intento: Buscar exacto por nombre (sin región)
    let [comisariaResult] = await db.execute(
        `SELECT id, nombre FROM comisarias
         WHERE UPPER(nombre) = ? LIMIT 1`,
        [depNormalizada]
    );

    // 2️⃣ Intento: Búsqueda flexible con LIKE
    if (comisariaResult.length === 0) {
        [comisariaResult] = await db.execute(
            `SELECT id, nombre FROM comisarias
             WHERE UPPER(nombre) LIKE CONCAT('%', ?, '%') LIMIT 1`,
            [depNormalizada]
        );
    }

    // 3️⃣ Intento: Solo por nombre original si falla todo
    if (comisariaResult.length === 0) {
        [comisariaResult] = await db.execute(
            `SELECT id, nombre FROM comisarias
             WHERE UPPER(nombre) LIKE CONCAT('%', ?, '%') LIMIT 1`,
            [depOriginal.toUpperCase()]
        );
    }

    if (comisariaResult.length > 0) {
        id_comisaria = comisariaResult[0].id;
        console.log(`✅ ID de comisaria encontrada: ${id_comisaria} (${comisariaResult[0].nombre})`);
    } else {
        console.log(`⚠️ No se encontró id_comisaria para: "${depOriginal}"`);
    }
}


        // Procesar causantes como array de objetos
        let causantes = [];
        if (data.causantes && Array.isArray(data.causantes)) {
            causantes = data.causantes.filter(c => c.nombre_causante || c.alias_causante); // Filtrar vacíos
        }

        // SQL para hecho (sin campos de causante)
        const sqlHecho = `
            INSERT INTO hechos_qgis (
                id_comisaria, categoria_especial, nro_imagen_sumario, id_allanamiento,
                jurisdiccion_allanamiento, dependencia_allanamiento,
                jurisdiccion, dependencia,
                fecha_delito, fecha_delito_date, mes_delito, dia_delito, hora_delito,
                franja_horaria, es_zona_urbana,
                direccion_hecho, lugar_hecho, detalle_lugar,
                delito_cometido, modus_operandi,
                vehiculos_utilizados, descripcion_vehiculos,
                arma_utilizada, detalle_arma,
                elemento_sustraido, descripcion_elemento,
                reseña_hecho, coord_x, coord_y,
                sexo_victima, edad_victima, nombre_victima, dni_victima, domicilio_victima,
                nombre_denunciante, dni_denunciante, edad_denunciante,
                vinculo_denunciante_victima, sexo_denunciante, domicilio_denunciante,
                mencionado,
                alias_causante, sexo_causante, edad_causante, dni_causante, domicilio_causante, descripcion_causante, nombre_causante,
                hecho_resuelto,
                fecha_allanamiento, hora_allanamiento, mes_allanamiento,
                direccion_allanamiento, detalle_lugar_allanamiento, descripcion_allanamiento,
                dependencia_a_cargo, detalle_elementos_secu, elemento_secuestrado,
                detalle_elemento_secuestrado_1, detalle_elemento_secuestrado_2, detalle_elemento_secuestrado_3,
                situacion_causante, breve_descripcion_allanamiento,
                activo_en_dbf, editado_manualmente,
                fecha_registro, fecha_modificacion,
                resuelto_por, notificacion_leida, fecha_actu
            ) VALUES (
                ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
            )
        `;

        const valuesHecho = [
            id_comisaria,
            null,
            data.nro_imagen_sumario || null,
            data.id_allanamiento || null,
            data.jurisdiccion_allanamiento || null,
            data.dependencia_allanamiento || null,
            data.jurisdiccion_hecho || null,
            data.dependencia_interviniente || null,
            data.fecha_delito || null,
            data.fecha_delito || null,
            data.mes_delito || null,
            data.dia_delito || null,
            data.hora_delito || null,
            data.franja_horaria || null,
            data.es_zona_urbana || null,
            data.direccion_hecho || null,
            data.lugar_hecho || null,
            data.detalle_lugar_hecho || null,
            data.delito_cometido || null,
            data.modus_operandi || null,
            procesarArray(data.vehiculos_utilizados),
            data.descripcion_vehiculos || null,
            procesarArray(data.arma_utilizada),
            data.detalle_arma || null,
            procesarArray(data.elemento_sustraido),
            data.detalle_elemento_sustraido || null,
            data.reseña_hecho || null,
            data.coord_x,
            data.coord_y,
            data.sexo_victima || null,
            data.edad_victima || null,
            data.nombre_victima || null,
            data.dni_victima || null,
            data.direccion_victima || null,
            data.nombre_denunciante || null,
            data.dni_denunciante || null,
            data.edad_denunciante || null,
            data.vinculo_denunciante_victima || null,
            data.sexo_denunciante || null,
            data.direccion_denunciante || null,
            null, // mencionado (ahora en causantes)
            null, // alias_causante
            null, // sexo_causante
            null, // edad_causante
            null, // dni_causante
            null, // domicilio_causante
            null, // descripcion_causante
            null, // nombre_causante
            data.hecho_resuelto || 'NO',
            data.fecha_allanamiento || null,
            data.hora_allanamiento || null,
            data.mes_allanamiento || null,
            data.direccion_allanamiento || null,
            data.detalle_lugar_allanamiento || null,
            data.descripcion_allanamiento || null,
            data.dependencia_a_cargo || null,
            data.detalle_elementos_secu || null,
            procesarArray(data.elemento_secuestrado),
            data.detalle_elemento_secuestrado_1 || null,
            data.detalle_elemento_secuestrado_2 || null,
            data.detalle_elemento_secuestrado_3 || null,
            data.situacion_procesal_causante || null,
            data.breve_descripcion_allanamiento || null,
            1,
            0,
            new Date(),
            new Date(),
            procesarArray(data.resuelto_por),
            null,
            null
        ];

        // Insertar hecho
        const [result] = await db.execute(sqlHecho, valuesHecho);
        const idHecho = result.insertId;

        // Insertar causantes
        console.log('ID HECHO:', idHecho);
        console.log('CAUSANTES A INSERTAR:', causantes);
        if (causantes.length > 0) {
            const sqlCausante = `
                INSERT INTO causantes (id_hecho, mencionado, alias_causante, sexo_causante, edad_causante, dni_causante, domicilio_causante, descripcion_causante, nombre_causante)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;
            for (const causante of causantes) {
                await db.execute(sqlCausante, [
                    idHecho,
                    causante.mencionado || null,
                    causante.alias_causante || null,
                    causante.sexo_causante || null,
                    causante.edad_causante || null,
                    causante.dni_causante || null,
                    causante.domicilio_causante || null,
                    causante.descripcion_causante || null,
                    causante.nombre_causante || null
                ]);
            }
        }

        res.status(201).json({
            success: true,
            id: idHecho,
            message: 'Hecho registrado exitosamente'
        });

    } catch (error) {
        console.error('🔥 ERROR REAL:', error);
        return res.status(500).json({
            message: error.message,
            stack: error.stack
        });
    }
});

router.get('/buscar/:term', authMiddleware, async (req, res) => {
    try {
        const { term } = req.params;
        const decodedTerm = decodeURIComponent(term);

        const query = `
            SELECT h.id AS id_hecho, h.nro_imagen_sumario AS sumario, h.id_allanamiento, h.delito_cometido AS delito, h.modus_operandi, h.fecha_delito, h.hora_delito, h.lugar_hecho AS lugar_delito, h.descripcion_elemento, c.nombre AS comisaria, r.nombre_regional AS regional
            FROM hechos_qgis h
            LEFT JOIN comisarias c ON h.id_comisaria = c.id
            LEFT JOIN regionales r ON c.id_regional = r.id_regional
            WHERE h.nro_imagen_sumario LIKE ? OR h.delito_cometido LIKE ? OR h.modus_operandi LIKE ? OR h.lugar_hecho LIKE ? OR h.direccion_hecho LIKE ? OR h.descripcion_elemento LIKE ?
            ORDER BY h.fecha_delito DESC
            LIMIT 50
        `;
        const searchTerm = `%${decodedTerm}%`;
        const [results] = await db.execute(query, [searchTerm, searchTerm, searchTerm, searchTerm, searchTerm, searchTerm]);

        res.json(results);
    } catch (error) {
        console.error('Error buscando registros:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

router.get('/detalle/:id_hecho', authMiddleware, async (req, res) => {
    try {
        const { id_hecho } = req.params;
        const query = `SELECT * FROM hechos_qgis WHERE id = ?`;
        const [results] = await db.execute(query, [id_hecho]);
        if (results.length === 0) {
            return res.status(404).json({ error: 'Registro no encontrado' });
        }
        res.json(results[0]);
    } catch (error) {
        console.error('Error obteniendo detalle del registro:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// Endpoint para obtener causantes de un hecho
router.get('/:id_hecho/causantes', authMiddleware, async (req, res) => {
    try {
        const { id_hecho } = req.params;
        const query = `SELECT * FROM causantes WHERE id_hecho = ? ORDER BY id`;
        const [results] = await db.execute(query, [id_hecho]);
        res.json(results);
    } catch (error) {
        console.error('Error obteniendo causantes:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

module.exports = router;
