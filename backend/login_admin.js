// Script simple para hacer login y obtener token
const axios = require('axios');

async function loginAdmin() {
    try {
        console.log('🔑 Intentando login como admin...');

        const response = await axios.post('http://localhost:3001/api/auth/login', {
            email: 'admin@admin.com',
            contraseña: 'admin123' // Si no funciona, cambia esta contraseña
        });

        console.log('✅ Login exitoso!');
        console.log('📋 TOKEN:', response.data.token);
        console.log('');
        console.log('📝 Copia este token y reemplaza "TU_TOKEN_ADMIN_AQUI" en:');
        console.log('   - probar_notificaciones.js');
        console.log('   - detectar_nuevos_hechos.js');
        console.log('');
        console.log('🚀 Luego ejecuta: node probar_notificaciones.js');

    } catch (error) {
        console.error('❌ Error en login:', error.response?.data || error.message);
        console.log('');
        console.log('💡 Si la contraseña no es correcta:');
        console.log('1. Ejecuta: node cambiar_password_admin.js');
        console.log('2. Esto cambiará la contraseña a "admin123"');
        console.log('3. Luego vuelve a ejecutar este script');
    }
}

loginAdmin();