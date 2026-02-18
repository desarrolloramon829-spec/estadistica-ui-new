// Script rápido para probar notificaciones con token real
const axios = require('axios');

// Token generado con la clave secreta correcta
const TOKEN_REAL = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZF91c3VhcmlvIjoxLCJlbWFpbCI6ImFkbWluQGFkbWluLmNvbSIsInJvbCI6ImFkbWluIiwibm9tYnJlIjoiQWRtaW4iLCJhcGVsbGlkbyI6IlNpc3RlbWEiLCJpYXQiOjE3NjgzMTc4NTEsImV4cCI6MTc2ODQwNDI1MX0.lEZ8YksCCjBhlM-0hzeThgeRbeqenCb9UQeDNoC1Xzc';

async function probarNotificacionesRapido() {
    if (TOKEN_REAL === 'TU_TOKEN_AQUI') {
        console.log('❌ Primero obtén un token real:');
        console.log('1. Inicia el backend: npm start');
        console.log('2. Ejecuta: node obtener_token_dev.js');
        console.log('3. Copia el token y reemplaza TU_TOKEN_AQUI');
        return;
    }

    const hechosEjemplo = [
        {
            type: 'Feature',
            geometry: { type: 'Point', coordinates: [-65.2176, -26.8083] },
            properties: {
                numero_denuncia: 'TEST-001',
                delito: '050-HURTO',
                modus_operandi: 'PUNGA',
                fecha: '2025-01-13',
                resuelto: 'NO'
            }
        }
    ];

    try {
        console.log('🔔 Probando notificaciones...');

        const response = await axios.post('http://localhost:3001/api/registros/notificar-nuevos-hechos', {
            hechos: hechosEjemplo
        }, {
            headers: { 'Authorization': `Bearer ${TOKEN_REAL}` }
        });

        console.log('✅ ¡Notificación enviada exitosamente!');
        console.log('📱 Revisa el mapa - deberías ver la campanita con notificación');

    } catch (error) {
        console.error('❌ Error:', error.response?.data || error.message);
    }
}

probarNotificacionesRapido();