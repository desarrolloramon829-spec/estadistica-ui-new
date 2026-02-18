// Script para obtener token de admin para las notificaciones
const axios = require('axios');

async function obtenerTokenAdmin() {
    try {
        console.log('🔑 Obteniendo token de admin...');

        // Credenciales de admin (ajusta según tu base de datos)
        const credenciales = {
            email: 'admin@admin.com', // Email del admin encontrado
            contraseña: 'admin123' // Cambia por la contraseña real si es diferente
        };

        const response = await axios.post('http://localhost:3001/api/auth/login', credenciales);

        const token = response.data.token;
        console.log('✅ Token obtenido exitosamente');
        console.log('📋 Token:', token);
        console.log('');
        console.log('📝 Copia este token y pégalo en:');
        console.log('   - backend/detectar_nuevos_hechos.js');
        console.log('   - backend/probar_notificaciones.js');
        console.log('');
        console.log('🔄 Reemplaza "TU_TOKEN_ADMIN_AQUI" con este token');

        return token;

    } catch (error) {
        console.error('❌ Error obteniendo token:', error.response?.data || error.message);
        console.log('');
        console.log('💡 Soluciones:');
        console.log('1. Verifica que el backend esté ejecutándose');
        console.log('2. Confirma las credenciales de admin en la base de datos');
        console.log('3. Asegúrate de que el usuario tenga rol "admin"');
        console.log('');
        console.log('🔍 Para verificar usuarios en la base de datos:');
        console.log('   SELECT * FROM usuarios WHERE rol = "admin" AND activo = 1;');
    }
}

obtenerTokenAdmin();