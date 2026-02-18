const db = require('./config/database');

async function debugConteoErrores() {
    const idComisaria = 56; // Comisaría 12

    try {
        // 1. Query de operadores.js (todos los registros)
        const [todosRegistros] = await db.execute(
            `SELECT id, nro_imagen_sumario, id_allanamiento, fecha_delito, delito_cometido, modus_operandi,
                    elemento_sustraido, arma_utilizada, hora_delito, franja_horaria, lugar_hecho, detalle_lugar
             FROM hechos_qgis 
             WHERE id_comisaria = ? 
             AND activo_en_dbf = 1 
             AND (editado_manualmente IS NULL OR editado_manualmente = 0)`,
            [idComisaria]
        );

        console.log(`\n=== QUERY OPERADORES.JS ===`);
        console.log(`Total registros: ${todosRegistros.length}`);

        // Contar errores como en operadores.js
        const registrosConError = new Set();
        let conteoTipos = {
            sin_identificador: 0,
            formato_sumario: 0,
            sin_fecha: 0,
            delito_modus: 0,
            franja_horaria: 0,
            elemento_sustraido: 0,
            arma_robo_agravado: 0,
            lugar_detalle: 0,
            allanamiento_incorrecto: 0,
            anio_2024: 0
        };

        todosRegistros.forEach(reg => {
            let tieneAlgunError = false;

            // Sin identificador
            if ((!reg.nro_imagen_sumario || reg.nro_imagen_sumario === '') && 
                (!reg.id_allanamiento || reg.id_allanamiento === '')) {
                conteoTipos.sin_identificador++;
                tieneAlgunError = true;
            }

            // Formato sumario
            if (reg.nro_imagen_sumario && reg.nro_imagen_sumario !== '') {
                const sumarioUpper = reg.nro_imagen_sumario.toUpperCase();
                if (!sumarioUpper.startsWith('D-') && !sumarioUpper.startsWith('A-') && 
                    !sumarioUpper.startsWith('EXCEL') && !sumarioUpper.startsWith('MEMORANDUM') && 
                    !sumarioUpper.startsWith('IMG.')) {
                    conteoTipos.formato_sumario++;
                    tieneAlgunError = true;
                }
            }

            // Sin fecha
            if (!reg.fecha_delito || reg.fecha_delito === '') {
                conteoTipos.sin_fecha++;
                tieneAlgunError = true;
            }

            // Año 2024
            const tieneAnio2024 = (reg.nro_imagen_sumario && (reg.nro_imagen_sumario.endsWith('/2024') || reg.nro_imagen_sumario.endsWith('-2024'))) ||
                                 (reg.id_allanamiento && (reg.id_allanamiento.endsWith('/2024') || reg.id_allanamiento.endsWith('-2024')));
            if (tieneAnio2024) {
                conteoTipos.anio_2024++;
                tieneAlgunError = true;
            }

            if (tieneAlgunError) {
                registrosConError.add(reg.id);
            }
        });

        console.log(`Registros únicos con error: ${registrosConError.size}`);
        console.log(`Desglose:`, conteoTipos);

        // 2. Query de registros.js (erroresBasicos)
        const [erroresBasicos] = await db.execute(
            `SELECT id FROM hechos_qgis 
             WHERE id_comisaria = ? 
             AND activo_en_dbf = 1
             AND (editado_manualmente IS NULL OR editado_manualmente = 0)
             AND (
                -- Sin identificador válido
                (nro_imagen_sumario IS NULL OR nro_imagen_sumario = '') 
                AND (id_allanamiento IS NULL OR id_allanamiento = '')
                OR
                -- Sumario con formato incorrecto
                (nro_imagen_sumario IS NOT NULL AND nro_imagen_sumario != '' AND
                    UPPER(nro_imagen_sumario) NOT LIKE 'D-%' 
                    AND UPPER(nro_imagen_sumario) NOT LIKE 'A-%' 
                    AND UPPER(nro_imagen_sumario) NOT LIKE 'EXCEL%' 
                    AND UPPER(nro_imagen_sumario) NOT LIKE 'MEMORANDUM%'
                    AND UPPER(nro_imagen_sumario) NOT LIKE 'IMG.%'
                )
                OR
                -- Sin fecha
                fecha_delito IS NULL OR fecha_delito = ''
                OR
                -- Registros de 2024
                nro_imagen_sumario LIKE '%/2024'
                OR nro_imagen_sumario LIKE '%-2024'
                OR id_allanamiento LIKE '%/2024'
                OR id_allanamiento LIKE '%-2024'
            )`,
            [idComisaria]
        );

        console.log(`\n=== QUERY REGISTROS.JS (erroresBasicos) ===`);
        console.log(`Total registros con errores básicos: ${erroresBasicos.length}`);

        // IDs únicos
        const idsOperadores = new Set([...registrosConError]);
        const idsRegistros = new Set(erroresBasicos.map(r => r.id));

        // Diferencias
        const soloEnOperadores = [...idsOperadores].filter(id => !idsRegistros.has(id));
        const soloEnRegistros = [...idsRegistros].filter(id => !idsOperadores.has(id));

        console.log(`\n=== DIFERENCIAS ===`);
        console.log(`IDs solo en operadores.js (${soloEnOperadores.length}):`, soloEnOperadores);
        console.log(`IDs solo en registros.js (${soloEnRegistros.length}):`, soloEnRegistros);

        // Si hay diferencias, mostrar los registros
        if (soloEnOperadores.length > 0) {
            const [detalles] = await db.execute(
                `SELECT id, nro_imagen_sumario, id_allanamiento, fecha_delito 
                 FROM hechos_qgis WHERE id IN (${soloEnOperadores.join(',')})`,
                []
            );
            console.log(`\n=== REGISTROS SOLO EN OPERADORES ===`);
            console.table(detalles);
        }

        if (soloEnRegistros.length > 0) {
            const [detalles] = await db.execute(
                `SELECT id, nro_imagen_sumario, id_allanamiento, fecha_delito 
                 FROM hechos_qgis WHERE id IN (${soloEnRegistros.join(',')})`,
                []
            );
            console.log(`\n=== REGISTROS SOLO EN REGISTROS ===`);
            console.table(detalles);
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        process.exit();
    }
}

debugConteoErrores();
