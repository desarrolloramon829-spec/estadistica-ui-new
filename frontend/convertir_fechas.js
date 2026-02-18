const mysql = require('mysql2/promise');
require('dotenv').config();

const dbConfig = {
    host: '192.168.1.85',
    user: 'appuser',
    password: '7895123654',
    database: 'estadistica_delitos',
    port: 3306
};

function parsearFecha(fechaTexto) {
    if (!fechaTexto) return null;
    
    // Formato esperado: "viernes 31-10-2025" o "31-10-2025"
    const match = fechaTexto.match(/(\d{1,2})-(\d{1,2})-(\d{4})/);
    if (!match) return null;
    
    const dia = match[1].padStart(2, '0');
    const mes = match[2].padStart(2, '0');
    const anio = match[3];
    
    // Formato MySQL: YYYY-MM-DD
    return `${anio}-${mes}-${dia}`;
}

async function convertirFechas() {
    console.log('🔄 Iniciando conversión de fechas...');
    
    const conn = await mysql.createConnection(dbConfig);
    
    // Obtener todos los registros
    const [registros] = await conn.execute('SELECT id, fecha_delito FROM hechos_qgis');
    
    console.log(`📊 Total de registros: ${registros.length}`);
    
    let convertidos = 0;
    let errores = 0;
    
    for (const reg of registros) {
        if (!reg.fecha_delito) continue;
        
        const fechaConvertida = parsearFecha(reg.fecha_delito);
        
        if (fechaConvertida) {
            try {
                await conn.execute(
                    'UPDATE hechos_qgis SET fecha_delito_date = ? WHERE id = ?',
                    [fechaConvertida, reg.id]
                );
                convertidos++;
            } catch (err) {
                console.error(`Error en registro ${reg.id}:`, err.message);
                errores++;
            }
        }
    }
    
    await conn.end();
    
    console.log(`✅ Conversión completada:`);
    console.log(`   - Registros convertidos: ${convertidos}`);
    console.log(`   - Errores: ${errores}`);
}

convertirFechas().catch(console.error);
