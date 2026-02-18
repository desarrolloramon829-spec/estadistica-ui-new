const db = require('./config/database');
const io = require('socket.io-client');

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

// Función para detectar campos desordenados (contenido en campo incorrecto)
function esCampoDesordenado(row) {
    const campos = {
        resuelto_por: row.resuelto_por,
        mencionado: row.mencionado,
        edad_victima: row.edad_victima,
        arma_utilizada: row.arma_utilizada,
        elemento_sustraido: row.elemento_sustraido,
        lugar_hecho: row.lugar_hecho,
        detalle_lugar: row.detalle_lugar
    };

    // Patrones que indican contenido incorrecto en cada campo
    const patronesIncorrectos = {
        // resuelto_por no debería contener:
        resuelto_por: [
            /^\{\d+\}$/,  // números entre llaves solos {38} (edades)
            /^\d+$/,      // solo números (edades)
            /ARMA_BLANCA|ARMA_DE_FUEGO|CUCHILLO|PISTOLA|REVOLVER/, // armas
            /MOTOVEHICULO|AUTOMOTOR/, // elementos sustraídos
            /CALLE|AVENIDA|PLAZA|PISO|DEPARTAMENTO/, // lugares
            /VIVIENDA|COMERCIO|VEHICULO/ // tipos de lugar
        ],
        
        // mencionado no debería contener:
        mencionado: [
            /ARMA_BLANCA|ARMA_DE_FUEGO|CUCHILLO|REVOLVER/, // armas (excepto PISTOLA que puede ser nombre)
            /MOTOVEHICULO|AUTOMOTOR|TELEFONO|CELULAR|BILLETERA/, // elementos
            /CALLE|AVENIDA|PLAZA|PISO|DEPARTAMENTO/, // direcciones
            /VIVIENDA|COMERCIO|VEHICULO/, // lugares
            /^\d+$/ // solo números
        ],
        
        // edad_victima debería ser solo números, no texto largo
        edad_victima: [
            /^[A-Z\s]+$/, // solo letras mayúsculas (nombres, lugares)
            /ARMA|CALLE|AVENIDA|PLAZA/, // palabras que no son edades
            /\{.*\}/, // contenido entre llaves
            /MOTOVEHICULO|AUTOMOTOR/ // elementos
        ],
        
        // arma_utilizada no debería contener:
        arma_utilizada: [
            /^[A-Z\s]{20,}$/, // nombres largos de personas
            /CALLE|AVENIDA|PLAZA|PISO|DEPARTAMENTO/, // direcciones
            /VIVIENDA|COMERCIO|VEHICULO/, // lugares
            /^\d+$/ // solo números
        ],
        
        // elemento_sustraido no debería contener:
        elemento_sustraido: [
            /^[A-Z\s]{30,}$/, // nombres muy largos de personas
            /CALLE|AVENIDA|PLAZA|PISO|DEPARTAMENTO/, // direcciones
            /VIVIENDA|COMERCIO/, // lugares sin elementos
            /^\{\d+\}$/ // números entre llaves
        ]
    };

    // Verificar cada campo
    for (const [campo, valor] of Object.entries(campos)) {
        if (!valor || valor.trim() === '' || valor.toUpperCase() === 'NO_CONSTA') continue;
        
        const valorUpper = valor.toUpperCase().trim();
        const patrones = patronesIncorrectos[campo];
        
        if (patrones) {
            for (const patron of patrones) {
                if (patron.test(valorUpper)) {
                    console.log(`Campo desordenado detectado: ${campo} contiene "${valor}" (parece contenido de otro campo)`);
                    return true;
                }
            }
        }
        
        // Validaciones adicionales específicas
        if (campo === 'edad_victima') {
            // Edad debería ser un número razonable (0-120)
            const edadNum = parseInt(valor);
            if (isNaN(edadNum) || edadNum < 0 || edadNum > 120) {
                if (!valorUpper.includes('AÑOS') && !valorUpper.includes('MESES') && valor.length > 3) {
                    console.log(`Campo desordenado detectado: edad_victima "${valor}" no parece una edad válida`);
                    return true;
                }
            }
        }
        
        if (campo === 'resuelto_por') {
            // resuelto_por no debería ser muy corto, excepto abreviaturas comunes o valores entre llaves
            if (valor.length < 3 && !valorUpper.match(/^(DPI|PDI|UFU|DDI)$/) && !valorUpper.match(/^\{.*\}$/)) {
                console.log(`Campo desordenado detectado: resuelto_por "${valor}" es demasiado corto para ser válido`);
                return true;
            }
        }
    }
    
    return false;
}

// Función para detectar nuevos errores de carga
async function detectarNuevosErrores() {
    try {
        console.log('🔍 Buscando nuevos errores de carga en todas las comisarias...');

        // Fecha desde enero 2026
        const fechaDesde = '2026-01-01';
        const fechaHasta = new Date().toISOString().split('T')[0];

        // Query para errores básicos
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
                -- Sumario con formato incorrecto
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

        // Query para todos los registros para validaciones adicionales
        let queryTodos = `
            SELECT h.*, c.nombre AS nombre_comisaria, r.nombre_regional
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

        // Funciones de validación (copiadas de registros.js)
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

        // Validar registros adicionales
        const erroresAdicionales = todosRegistros.filter(reg => {
            const tieneErrorDelitoModus = esDelitoModusInvalido(reg.delito_cometido, reg.modus_operandi);
            const tieneErrorFranja = reg.hora_delito && reg.franja_horaria &&
                esFranjaHorariaInvalida(reg.hora_delito, reg.franja_horaria);
            const tieneErrorElemento = esElementoSustraidoInvalido(reg.delito_cometido, reg.modus_operandi, reg.elemento_sustraido);
            const tieneErrorArma = esArmaInvalidaEnRoboAgravado(reg.delito_cometido, reg.arma_utilizada);
            const tieneErrorLugarDetalle = esLugarDetalleLugarInvalido(reg.lugar_hecho, reg.detalle_lugar);
            const tieneErrorCampoDesordenado = esCampoDesordenado(reg);
            return tieneErrorDelitoModus || tieneErrorFranja || tieneErrorElemento || tieneErrorArma || tieneErrorLugarDetalle || tieneErrorCampoDesordenado;
        });

        // Combinar todos los errores
        const erroresMap = new Map();
        [...erroresBasicos, ...erroresAdicionales].forEach(error => {
            if (!erroresMap.has(error.id)) {
                // Determinar tipos de error (lógica completa)
                const tiposError = [];

                if ((!error.nro_imagen_sumario || error.nro_imagen_sumario === '') &&
                    (!error.id_allanamiento || error.id_allanamiento === '')) {
                    tiposError.push('Sin identificador');
                } else {
                    // Verificar formato de identificadores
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
                    tiposError.push('Delito-modus inválido');
                }

                if (error.hora_delito && error.franja_horaria &&
                    esFranjaHorariaInvalida(error.hora_delito, error.franja_horaria)) {
                    tiposError.push('Franja horaria incorrecta');
                }

                if (esElementoSustraidoInvalido(error.delito_cometido, error.modus_operandi, error.elemento_sustraido)) {
                    tiposError.push('Elemento sustraído inválido');
                }

                if (esArmaInvalidaEnRoboAgravado(error.delito_cometido, error.arma_utilizada)) {
                    tiposError.push('Arma inválida para robo agravado');
                }

                if (esLugarDetalleLugarInvalido(error.lugar_hecho, error.detalle_lugar)) {
                    tiposError.push('Clasificación del lugar incorrecta');
                }

                if (esCampoDesordenado(error)) {
                    tiposError.push('Campos desordenados');
                }

                error.tipo_error = tiposError.join(', ');
                error.nombre_comisaria = error.nombre_comisaria || 'Comisaría desconocida';
                error.nombre_regional = error.nombre_regional || 'Regional desconocida';
                if (tiposError.length > 0) {
                    erroresMap.set(error.id, error);
                }
            }
        });

        const errores = Array.from(erroresMap.values());

        console.log(`📊 Encontrados ${errores.length} errores de carga desde ${fechaDesde}`);

        return {
            success: true,
            errores_encontrados: errores.length,
            errores
        };

    } catch (error) {
        console.error('❌ Error detectando nuevos errores:', error);
        return {
            success: false,
            error: error.message
        };
    }
}

// Ejecutar si se llama directamente
if (require.main === module) {
    detectarNuevosErrores()
        .then(result => {
            // Imprimir solo el JSON al final para que el endpoint pueda parsearlo
            console.log(JSON.stringify(result));
            process.exit(0);
        })
        .catch(error => {
            console.error('❌ Error:', error);
            console.log(JSON.stringify({ success: false, error: error.message }));
            process.exit(1);
        });
}

module.exports = { detectarNuevosErrores };