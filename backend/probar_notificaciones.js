// Script de prueba para simular notificaciones de nuevos hechos
const axios = require('axios');

async function probarNotificaciones() {
    // Hechos de ejemplo
    const hechosEjemplo = [
        {
            type: 'Feature',
            geometry: {
                type: 'Point',
                coordinates: [-65.2176, -26.8083] // Tucumán
            },
            properties: {
                numero_denuncia: 'TEST-001',
                delito: '050-HURTO',
                modus_operandi: 'PUNGA',
                fecha: '2025-01-13',
                resuelto: 'NO'
            }
        },
        {
            type: 'Feature',
            geometry: {
                type: 'Point',
                coordinates: [-65.2076, -26.8183]
            },
            properties: {
                numero_denuncia: 'TEST-002',
                delito: '051-ROBO',
                modus_operandi: 'ARREBATO',
                fecha: '2025-01-13',
                resuelto: 'NO'
            }
        }
    ];

    try {
        console.log('🔔 Enviando notificación de prueba...');

        const response = await axios.post('http://localhost:3001/api/registros/notificar-nuevos-hechos', {
            hechos: hechosEjemplo
        }, {
            headers: {
                'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZF91c3VhcmlvIjoxLCJlbWFpbCI6ImFkbWluQGFkbWluLmNvbSIsInJvbCI6ImFkbWluIiwibm9tYnJlIjoiQWRtaW4iLCJhcGVsbGlkbyI6IlNpc3RlbWEiLCJpYXQiOjE3NjgzMTc4NTEsImV4cCI6MTc2ODQwNDI1MX0.lEZ8YksCCjBhlM-0hzeThgeRbeqenCb9UQeDNoC1Xzc'
            }
        });

        console.log('✅ Notificación enviada:', response.data);

    } catch (error) {
        console.error('❌ Error:', error.response?.data || error.message);
    }
}

probarNotificaciones();