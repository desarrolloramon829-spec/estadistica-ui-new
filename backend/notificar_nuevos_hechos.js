const axios = require('axios');

// Script para notificar nuevos hechos sincronizados
// Uso: node notificar_nuevos_hechos.js <id_comisaria> <numero_denuncia1> <numero_denuncia2> ...

async function notificarNuevosHechos() {
    const args = process.argv.slice(2);

    if (args.length < 2) {
        console.error('Uso: node notificar_nuevos_hechos.js <id_comisaria> <numero_denuncia1> [numero_denuncia2] ...');
        process.exit(1);
    }

    const idComisaria = args[0];
    const numerosDenuncia = args.slice(1);

    try {
        // Obtener detalles de los hechos desde la base de datos
        const response = await axios.get(`http://localhost:3001/api/registros/${idComisaria}`, {
            headers: {
                'Authorization': 'Bearer TU_TOKEN_AQUI' // Necesitas proporcionar un token válido
            }
        });

        // Filtrar los hechos que coinciden con los números de denuncia
        const hechosNuevos = response.data.filter(hecho =>
            numerosDenuncia.includes(hecho.numero_denuncia)
        );

        if (hechosNuevos.length === 0) {
            console.log('No se encontraron hechos nuevos para notificar');
            return;
        }

        // Convertir a formato GeoJSON
        const hechosGeoJSON = hechosNuevos.map(hecho => ({
            type: 'Feature',
            geometry: {
                type: 'Point',
                coordinates: [parseFloat(hecho.lng), parseFloat(hecho.lat)]
            },
            properties: hecho
        }));

        // Enviar notificación
        await axios.post('http://localhost:3001/api/registros/notificar-nuevos-hechos', {
            hechos: hechosGeoJSON
        }, {
            headers: {
                'Authorization': 'Bearer TU_TOKEN_AQUI' // Token de admin
            }
        });

        console.log(`✅ Notificación enviada para ${hechosNuevos.length} hechos nuevos`);

    } catch (error) {
        console.error('❌ Error notificando hechos nuevos:', error.response?.data || error.message);
        process.exit(1);
    }
}

notificarNuevosHechos();