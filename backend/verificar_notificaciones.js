#!/usr/bin/env node

/**
 * 🔧 Script de Verificación y Corrección de Notificaciones
 * 
 * Verifica que:
 * 1. La columna notificacion_leida existe
 * 2. Todos los hechos existentes estén marcados como notificados
 * 3. Se eliminen registros duplicados en caché
 * 
 * Uso: node verificar_notificaciones.js
 */

const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

const dbConfig = {
    host: "192.168.1.85",
    user: "appuser",
    password: "7895123654",
    database: "estadistica_delitos",
    port: 3306,
};

const estadoFile = path.join(__dirname, '.notificaciones-estado.json');

async function verificarYCorregir() {
    let conn;
    try {
        conn = await mysql.createConnection(dbConfig);
        
        console.log('🔍 Verificando estructura de la BD...\n');
        
        // 1️⃣ Verificar si la columna existe
        const [columns] = await conn.execute(`
            SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_NAME = 'hechos_qgis' 
            AND COLUMN_NAME = 'notificacion_leida'
        `);
        
        if (columns.length === 0) {
            console.log('❌ La columna notificacion_leida NO EXISTE');
            console.log('➕ Creando columna...');
            await conn.execute(`
                ALTER TABLE hechos_qgis 
                ADD COLUMN notificacion_leida DATETIME DEFAULT NULL 
                COMMENT 'Fecha cuando se notificó. NULL = sin notificar'
            `);
            console.log('✅ Columna creada\n');
        } else {
            console.log('✅ Columna notificacion_leida existe\n');
        }
        
        // 2️⃣ Contar hechos sin marcar
        const [stats] = await conn.execute(`
            SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN notificacion_leida IS NULL THEN 1 ELSE 0 END) as sin_marcar
            FROM hechos_qgis
        `);
        
        console.log('📊 Estado actual de hechos:');
        console.log(`   Total: ${stats[0].total}`);
        console.log(`   Sin marcar como notificado: ${stats[0].sin_marcar}`);
        console.log(`   Ya marcados: ${stats[0].total - stats[0].sin_marcar}\n`);
        
        // 3️⃣ Si hay hechos sin marcar, marcarlos
        if (stats[0].sin_marcar > 0) {
            console.log(`⚠️  Hay ${stats[0].sin_marcar} hechos sin marcar como notificados`);
            console.log('🔧 Marcando todos como notificados...');
            
            const result = await conn.execute(`
                UPDATE hechos_qgis 
                SET notificacion_leida = NOW() 
                WHERE notificacion_leida IS NULL
            `);
            
            console.log(`✅ Marcados ${result[0].affectedRows} hechos\n`);
        }
        
        // 4️⃣ Limpiar archivo de estado
        console.log('🗑️  Limpiando caché de notificaciones...');
        if (fs.existsSync(estadoFile)) {
            fs.unlinkSync(estadoFile);
            console.log('✅ Caché limpiado\n');
        }
        
        // 5️⃣ Crear tabla de auditoría si no existe
        console.log('📋 Verificando tabla de auditoría...');
        await conn.execute(`
            CREATE TABLE IF NOT EXISTS hechos_notificaciones_leidas (
                id INT AUTO_INCREMENT PRIMARY KEY,
                id_hecho INT NOT NULL,
                usuario VARCHAR(255),
                fecha_lectura TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                fecha_visto_mapa TIMESTAMP NULL,
                FOREIGN KEY (id_hecho) REFERENCES hechos_qgis(id),
                KEY idx_id_hecho (id_hecho),
                KEY idx_fecha (fecha_lectura)
            )
        `);
        console.log('✅ Tabla de auditoría OK\n');
        
        // 6️⃣ Crear índice si no existe
        console.log('🔑 Verificando índices...');
        const [indexes] = await conn.execute(`
            SELECT INDEX_NAME FROM INFORMATION_SCHEMA.STATISTICS 
            WHERE TABLE_NAME = 'hechos_qgis' 
            AND INDEX_NAME = 'idx_notificacion_leida'
        `);
        
        if (indexes.length === 0) {
            await conn.execute(`
                CREATE INDEX idx_notificacion_leida ON hechos_qgis(notificacion_leida)
            `);
            console.log('✅ Índice creado\n');
        } else {
            console.log('✅ Índice existe\n');
        }
        
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('✅ Verificación completada correctamente');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
        console.log('Ahora:');
        console.log('1️⃣  node notificaciones.js - para obtener nuevos hechos');
        console.log('2️⃣  Los nuevos hechos tendrán notificacion_leida = NULL');
        console.log('3️⃣  Se notificarán sin duplicados\n');
        
    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    } finally {
        if (conn) await conn.end();
    }
}

verificarYCorregir();
