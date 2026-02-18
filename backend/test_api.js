const axios = require('axios');
const jwt = require('jsonwebtoken');
require('dotenv').config();

async function testAPI() {
    try {
        console.log('🔍 Probando endpoint de TEST...');

        // Generar un token JWT válido para pruebas
        const token = jwt.sign(
            { id: 1, email: 'test@test.com', rol: 'admin' },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        console.log('Token generado:', token.substring(0, 50) + '...');

        // Probar endpoint simple primero
        console.log('Testing simple endpoint...');
        const testResponse = await axios.post('http://localhost:3001/api/estadisticas/test-analisis', {}, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        console.log('✅ Test endpoint funciona:', testResponse.data);

        // Ahora probar el endpoint de análisis IA
        console.log('Testing análisis IA endpoint...');
        const response = await axios.post('http://localhost:3001/api/estadisticas/analisis-ia', {
            id_comisaria: 45,
            desde: '2025-01-01',
            hasta: '2025-12-31'
        }, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        console.log('✅ Análisis IA funciona:', response.data);

    } catch (error) {
        console.log('❌ Error en la petición:');
        console.log('Status:', error.response?.status);
        console.log('Data:', error.response?.data);
        console.log('Message:', error.message);

        if (error.response?.data?.technical) {
            console.log('Error técnico:', error.response.data.technical);
        }
    }
}

testAPI();