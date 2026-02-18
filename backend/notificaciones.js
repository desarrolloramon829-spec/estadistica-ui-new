#!/usr/bin/env node

/**
 * 🔔 Sistema de Notificaciones Simple
 * 
 * Este script:
 * 1. Se ejecuta cada 5 minutos (desde sync_python.bat)
 * 2. Busca hechos nuevos en la base de datos
 * 3. Emite una notificación a todos los clientes conectados
 * 
 * Uso: node notificaciones.js
 */

const axios = require('axios');
const mysql = require('mysql2/promise');

const dbConfig = {
    host: "192.168.1.85",
    user: "appuser",
    password: "7895123654",
    database: "estadistica_delitos",
    port: 3306,
};

// Archivo para guardar el último ID procesado
const fs = require('fs');
const path = require('path');
// Usar ruta absoluta para evitar problemas con directorio de trabajo
const estadoFile = path.join(__dirname, '.notificaciones-estado.json');

async function cargarEstado() {
    try {
        if (fs.existsSync(estadoFile)) {
            const data = fs.readFileSync(estadoFile, 'utf8');
            return JSON.parse(data);
        }
    } catch (error) {
        console.log('ℹ️  Primer uso - creando archivo de estado');
    }
    return { ultimoId: 0, ultimaFecha: new Date().toISOString() };
}

async function guardarEstado(estado) {
    fs.writeFileSync(estadoFile, JSON.stringify(estado, null, 2));
}

async function buscarHechosNuevos(ultimaFecha) {
    const conn = await mysql.createConnection(dbConfig);
    
    try {
        // Busca hechos que:
        // 1. Fueron creados/modificados recientemente
        // 2. NO han sido marcados como leídos (notificacion_leida IS NULL)
        // 3. Tienen coordenadas válidas
        // 4. Están activos en el DBF
        const [hechos] = await conn.execute(`
            SELECT
                h.id,
                h.id_comisaria,
                h.coord_x,
                h.coord_y,
                h.nro_imagen_sumario,
                h.id_allanamiento,
                h.delito_cometido,
                h.modus_operandi,
                h.fecha_delito,
                h.fecha_registro,
                h.hora_delito,
                h.franja_horaria,
                h.direccion_hecho,
                h.lugar_hecho,
                h.detalle_lugar,
                h.elemento_sustraido,
                h.arma_utilizada,
                h.hecho_resuelto,
                h.resuelto_por,
                h.reseña_hecho,
                h.editado_manualmente,
                h.categoria_especial,
                h.notificacion_leida,
                COALESCE(c.nombre, h.categoria_especial) as comisaria_nombre
            FROM hechos_qgis h
            LEFT JOIN comisarias c ON h.id_comisaria = c.id
            WHERE h.notificacion_leida IS NULL
            AND h.coord_x IS NOT NULL
            AND h.coord_y IS NOT NULL
            AND h.activo_en_dbf = 1
            ORDER BY h.fecha_delito_date DESC, h.hora_delito DESC
            LIMIT 50
        `, []);

        return hechos;
    } finally {
        await conn.end();
    }
}

async function notificar() {
    try {
        const estado = await cargarEstado();
        const hechosNuevos = await buscarHechosNuevos(estado.ultimaFecha);

        if (hechosNuevos.length === 0) {
            console.log('ℹ️  Sin hechos nuevos');
            return;
        }

        console.log(`🔔 Encontrados ${hechosNuevos.length} hechos nuevos (sin leer)`);

        // Convertir a GeoJSON para el mapa
        const hechosGeoJSON = hechosNuevos.map(hecho => ({
            type: 'Feature',
            geometry: {
                type: 'Point',
                coordinates: [parseFloat(hecho.coord_x), parseFloat(hecho.coord_y)]
            },
            properties: {
                id: hecho.id,
                id_comisaria: hecho.id_comisaria,
                nro_imagen_sumario: hecho.nro_imagen_sumario,
                id_allanamiento: hecho.id_allanamiento,
                delito_cometido: hecho.delito_cometido || 'SIN ESPECIFICAR',
                modus_operandi: hecho.modus_operandi || 'SIN ESPECIFICAR',
                fecha_delito: hecho.fecha_delito || new Date().toISOString().split('T')[0],
                fecha_registro: hecho.fecha_registro,
                hora_delito: hecho.hora_delito,
                franja_horaria: hecho.franja_horaria,
                direccion_hecho: hecho.direccion_hecho,
                lugar_hecho: hecho.lugar_hecho,
                detalle_lugar: hecho.detalle_lugar,
                elemento_sustraido: hecho.elemento_sustraido,
                arma_utilizada: hecho.arma_utilizada,
                hecho_resuelto: hecho.hecho_resuelto,
                resuelto_por: hecho.resuelto_por,
                reseña_hecho: hecho.reseña_hecho,
                editado_manualmente: hecho.editado_manualmente,
                categoria_especial: hecho.categoria_especial,
                comisaria_nombre: hecho.comisaria_nombre,
                notificacion_leida: hecho.notificacion_leida
            }
        }));

        // Enviar notificación al backend
        // Nota: sin autenticación porque es interno
        const response = await axios.post(
            'http://localhost:3001/api/registros/notificar-nuevos-hechos',
            { hechos: hechosGeoJSON },
            {
                headers: {
                    'Authorization': 'Bearer sistema-interno'
                }
            }
        ).catch(() => {
            // Si falla auth, intentar sin token (para desarrollo)
            return axios.post(
                'http://localhost:3001/api/registros/notificar-nuevos-hechos',
                { hechos: hechosGeoJSON }
            );
        });

        console.log('✅ Notificación enviada');

        // Ya no es necesario actualizar estado porque usamos notificacion_leida
        // El sistema ahora marca automáticamente los hechos como leídos

    } catch (error) {
        console.error('❌ Error:', error.message);
    }
}

notificar();