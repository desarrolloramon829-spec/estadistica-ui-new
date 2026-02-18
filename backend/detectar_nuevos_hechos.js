const mysql = require('mysql2/promise');
const axios = require('axios');

const dbConfig = {
  host: "192.168.1.85",
  user: "appuser",
  password: "7895123654",
  database: "estadistica_delitos",
  port: 3306,
};

// Función para obtener hechos nuevos (insertados en las últimas horas)
async function obtenerHechosNuevos(horasAtras = 1) {
    const conn = await mysql.createConnection(dbConfig);

    try {
        // Calcular fecha límite
        const fechaLimite = new Date();
        fechaLimite.setHours(fechaLimite.getHours() - horasAtras);

        const [rows] = await conn.execute(`
            SELECT
                id,
                nro_imagen_sumario as numero_denuncia,
                delito_cometido as delito,
                modus_operandi,
                fecha_delito,
                fecha_registro,
                hora_delito,
                direccion_hecho,
                lugar_hecho,
                detalle_lugar,
                elemento_sustraido,
                coord_x as lng,
                coord_y as lat,
                hecho_resuelto,
                categoria_especial
            FROM hechos_qgis
            WHERE fecha_delito_date >= ?
            AND coord_x IS NOT NULL
            AND coord_y IS NOT NULL
            ORDER BY fecha_delito_date DESC
            LIMIT 50
        `, [fechaLimite]);

        return rows;
    } finally {
        await conn.end();
    }
}

// Función para enviar notificación
async function enviarNotificacion(hechos) {
    try {
        // Convertir a formato GeoJSON
        const hechosGeoJSON = hechos.map(hecho => ({
            type: 'Feature',
            geometry: {
                type: 'Point',
                coordinates: [parseFloat(hecho.lng), parseFloat(hecho.lat)]
            },
            properties: {
                ...hecho,
                delito: `${hecho.delito || 'SIN ESPECIFICAR'}`,
                numero_denuncia: hecho.numero_denuncia || 'S/N',
                fecha: hecho.fecha_delito || new Date().toISOString().split('T')[0],
                fecha_registro: hecho.fecha_registro,
                modus_operandi: hecho.modus_operandi || 'SIN ESPECIFICAR',
                resuelto: hecho.hecho_resuelto === 'SI' ? 'SI' : 'NO'
            }
        }));

        // Enviar notificación al backend
        const response = await axios.post('http://localhost:3001/api/registros/notificar-nuevos-hechos', {
            hechos: hechosGeoJSON
        }, {
            headers: {
                'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZF91c3VhcmlvIjoxLCJlbWFpbCI6ImFkbWluQGFkbWluLmNvbSIsInJvbCI6ImFkbWluIiwibm9tYnJlIjoiQWRtaW4iLCJhcGVsbGlkbyI6IlNpc3RlbWEiLCJpYXQiOjE3NjgzMTc4NTEsImV4cCI6MTc2ODQwNDI1MX0.lEZ8YksCCjBhlM-0hzeThgeRbeqenCb9UQeDNoC1Xzc'
            }
        });

        console.log(`✅ Notificación enviada para ${hechos.length} hechos nuevos`);
        return response.data;

    } catch (error) {
        console.error('❌ Error enviando notificación:', error.response?.data || error.message);
        throw error;
    }
}

async function main() {
    const horasAtras = process.argv[2] ? parseInt(process.argv[2]) : 1; // Por defecto 1 hora

    console.log(`🔍 Buscando hechos nuevos en las últimas ${horasAtras} horas...`);

    try {
        const hechosNuevos = await obtenerHechosNuevos(horasAtras);

        if (hechosNuevos.length === 0) {
            console.log('ℹ️  No se encontraron hechos nuevos');
            return;
        }

        console.log(`📊 Encontrados ${hechosNuevos.length} hechos nuevos`);
        console.log('Hechos:', hechosNuevos.map(h => `${h.numero_denuncia} - ${h.delito}`).join(', '));

        await enviarNotificacion(hechosNuevos);

    } catch (error) {
        console.error('❌ Error en el proceso:', error.message);
        process.exit(1);
    }
}

// Ejecutar si se llama directamente
if (require.main === module) {
    main();
}

module.exports = { obtenerHechosNuevos, enviarNotificacion };