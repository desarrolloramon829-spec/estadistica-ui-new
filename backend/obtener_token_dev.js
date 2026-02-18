// Script para obtener token de desarrollo (sin contraseña)
const axios = require('axios');

async function obtenerTokenDesarrollo() {
    try {
        console.log('🔧 Obteniendo token de desarrollo...');

        const response = await axios.get('http://localhost:3001/api/auth/dev-token');

        const token = response.data.token;
        console.log('✅ Token de desarrollo obtenido');
        console.log('📋 TOKEN:', token);
        console.log('');
        console.log('⚠️  ATENCIÓN: Este es un endpoint temporal para desarrollo');
        console.log('🚨 REMUEVE el endpoint /api/auth/dev-token en producción');
        console.log('');
        console.log('📝 Copia este token y reemplaza "TU_TOKEN_ADMIN_AQUI" en:');
        console.log('   - probar_notificaciones.js');
        console.log('   - detectar_nuevos_hechos.js');

        return token;

    } catch (error) {
        console.error('❌ Error obteniendo token:', error.response?.data || error.message);
        console.log('');
        console.log('💡 Asegúrate de que:');
        console.log('1. El backend esté ejecutándose');
        console.log('2. Hay al menos un usuario admin activo en la base de datos');
    }
}

obtenerTokenDesarrollo();