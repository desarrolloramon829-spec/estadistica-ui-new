#!/usr/bin/env node

// Script de configuración automática de notificaciones
const fs = require('fs');
const path = require('path');
const axios = require('axios');

async function configurarNotificaciones() {
    console.log('🚀 Configurando sistema de notificaciones...\n');

    try {
        // 1. Obtener token
        console.log('1️⃣ Obteniendo token de admin...');
        const response = await axios.get('http://localhost:3001/api/auth/dev-token');
        const token = response.data.token;
        console.log('✅ Token obtenido\n');

        // 2. Actualizar scripts
        console.log('2️⃣ Actualizando scripts con el token...');

        const archivos = [
            'probar_notificaciones.js',
            'detectar_nuevos_hechos.js'
        ];

        for (const archivo of archivos) {
            const ruta = path.join(__dirname, archivo);
            let contenido = fs.readFileSync(ruta, 'utf8');

            // Reemplazar el token
            contenido = contenido.replace(
                /Bearer TU_TOKEN_ADMIN_AQUI/g,
                `Bearer ${token}`
            );

            fs.writeFileSync(ruta, contenido);
            console.log(`   ✅ ${archivo} actualizado`);
        }

        console.log('\n🎉 ¡Configuración completada!');
        console.log('📱 Ahora puedes probar: node probar_notificaciones.js');

    } catch (error) {
        console.error('❌ Error en configuración:', error.response?.data || error.message);
        console.log('\n💡 Asegúrate de que el backend esté ejecutándose: npm start');
    }
}

// Ejecutar si se llama directamente
if (require.main === module) {
    configurarNotificaciones();
}

module.exports = { configurarNotificaciones };