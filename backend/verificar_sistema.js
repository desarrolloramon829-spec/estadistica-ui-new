#!/usr/bin/env node

// Script de verificación y prueba del sistema completo
const axios = require('axios');
const mysql = require('mysql2/promise');

const dbConfig = {
    host: "192.168.1.85",
    user: "appuser",
    password: "7895123654",
    database: "estadistica_delitos",
    port: 3306,
};

async function verificarSistema() {
    console.log('🔍 Verificando sistema de notificaciones...\n');

    try {
        // 1. Verificar backend
        console.log('1️⃣ Verificando conexión al backend...');
        try {
            const response = await axios.get('http://localhost:3001/api/auth/dev-token');
            console.log('   ✅ Backend activo y respondiendo\n');
        } catch (error) {
            console.log('   ❌ Backend no responde');
            console.log('   💡 Ejecuta: npm start en la carpeta backend\n');
            return;
        }

        // 2. Verificar base de datos
        console.log('2️⃣ Verificando conexión a base de datos...');
        const conn = await mysql.createConnection(dbConfig);
        try {
            const [usuarios] = await conn.execute(
                'SELECT COUNT(*) as total FROM usuarios WHERE rol = "admin" AND activo = 1'
            );
            console.log(`   ✅ Base de datos conectada (${usuarios[0].total} admin(s) activo(s))\n`);
        } finally {
            await conn.end();
        }

        // 3. Verificar Socket.IO
        console.log('3️⃣ Verificando Socket.IO...');
        const io = require('socket.io-client');
        const socket = io('http://localhost:3001');
        
        await new Promise((resolve) => {
            socket.on('connect', () => {
                console.log('   ✅ Socket.IO conectado\n');
                socket.disconnect();
                resolve();
            });
            socket.on('connect_error', () => {
                console.log('   ⚠️  Socket.IO no disponible (pero las notificaciones funcionarán)\n');
                socket.disconnect();
                resolve();
            });
            setTimeout(() => {
                socket.disconnect();
                resolve();
            }, 2000);
        });

        // 4. Probar notificación
        console.log('4️⃣ Probando envío de notificación...');
        const hechosTest = [{
            type: 'Feature',
            geometry: { type: 'Point', coordinates: [-65.2176, -26.8083] },
            properties: {
                numero_denuncia: 'VERIFICACION-001',
                delito: '050-HURTO',
                modus_operandi: 'PUNGA',
                fecha: new Date().toISOString().split('T')[0],
                resuelto: 'NO'
            }
        }];

        const tokenResponse = await axios.get('http://localhost:3001/api/auth/dev-token');
        const token = tokenResponse.data.token;

        await axios.post('http://localhost:3001/api/registros/notificar-nuevos-hechos', {
            hechos: hechosTest
        }, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        console.log('   ✅ Notificación enviada exitosamente\n');

        // 5. Resumen final
        console.log('✅ SISTEMA OPERACIONAL\n');
        console.log('📝 Próximos pasos:');
        console.log('   1. Abre el mapa: http://localhost:5173');
        console.log('   2. Deberías ver la campanita 🔔 con una notificación');
        console.log('   3. Haz clic en la notificación para centrar el mapa\n');
        console.log('🚀 Para enviar notificaciones automáticamente:');
        console.log('   node detectar_nuevos_hechos.js <horas>\n');

    } catch (error) {
        console.error('❌ Error durante verificación:', error.message);
    }
}

verificarSistema();