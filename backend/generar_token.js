const jwt = require('jsonwebtoken');
require('dotenv').config();

async function generarTokenAdmin() {
    try {
        console.log('🔑 Generando token de admin...');

        // Crear token con la clave secreta correcta del .env
        const token = jwt.sign(
            {
                id_usuario: 1,
                email: 'admin@admin.com',
                rol: 'admin',
                nombre: 'Admin',
                apellido: 'Sistema'
            },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        console.log('✅ Token generado exitosamente');
        console.log('📋 TOKEN:', token);
        console.log('');
        console.log('📝 Copia este token y reemplaza en:');
        console.log('   - probar_notificaciones.js');
        console.log('   - detectar_nuevos_hechos.js');
        console.log('   - test_notificaciones.js');
        console.log('');
        console.log('💡 También puedes usar:');
        console.log('   node setup_notificaciones_rapido.js');

        return token;

    } catch (error) {
        console.error('❌ Error generando token:', error.message);
        process.exit(1);
    }
}

generarTokenAdmin();