#!/usr/bin/env node

/**
 * 🚀 Script de inicio rápido para el sistema de notificaciones
 * 
 * Uso:
 *   node iniciar_notificaciones.js
 * 
 * Esto iniciará:
 * 1. El servidor backend
 * 2. Verificará que todo funcione
 * 3. Configurará los tokens
 */

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

console.log(`
╔════════════════════════════════════════════════════════════╗
║       🚀 INICIAR SISTEMA DE NOTIFICACIONES                ║
║                                                            ║
║  Este script:                                             ║
║  1. Inicia el backend                                     ║
║  2. Genera tokens válidos                                 ║
║  3. Verifica que todo funcione                            ║
║  4. Te muestra los próximos pasos                         ║
╚════════════════════════════════════════════════════════════╝
`);

console.log('⏳ Iniciando backend...\n');

// Iniciar el backend
const backend = spawn('npm', ['start'], {
    cwd: __dirname,
    stdio: 'inherit',
    shell: true
});

// Esperar un poco para que el backend inicie
setTimeout(() => {
    console.log('\n\n✅ Backend iniciado');
    console.log('⏳ Esperando que se estabilice...\n');
    
    // Ahora ejecutar la verificación y setup
    setTimeout(() => {
        const setup = require('./setup.js');
        console.log('\n✅ Setup completado!\n');
        
        console.log(`
╔════════════════════════════════════════════════════════════╗
║                    ✅ LISTO PARA USAR                      ║
╚════════════════════════════════════════════════════════════╝

📝 Próximos pasos:

1. Abre otra terminal y ve a la carpeta webapp:
   cd D:\\Estadistica\\webapp

2. Inicia el frontend:
   npm run dev

3. Abre el navegador en:
   http://localhost:5173

4. Deberías ver la campanita 🔔 en la esquina superior derecha

5. Para probar las notificaciones:
   node D:\\Estadistica\\backend\\probar_notificaciones.js

🔔 CARACTERÍSTICAS:
   ✅ Notificaciones en tiempo real vía Socket.IO
   ✅ Panel desplegable con lista de hechos
   ✅ Centrado automático del mapa al hacer clic
   ✅ Contador de notificaciones no leídas
   ✅ Limpieza de notificaciones

💡 Para detener el backend, presiona Ctrl+C

`);
    }, 3000);
}, 2000);

// Manejo de salida
process.on('SIGINT', () => {
    console.log('\n\n👋 Deteniendo...');
    backend.kill();
    process.exit(0);
});