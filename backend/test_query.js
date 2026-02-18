const db = require('./config/database');

async function testQuery() {
    try {
        const query = `SELECT vehiculos_utilizados as vehiculo, COUNT(*) as cantidad
                       FROM hechos_qgis
                       WHERE activo_en_dbf = 1
                       AND fecha_delito_date BETWEEN '2025-01-01' AND '2025-12-31'
                       AND id_comisaria = 45
                       AND vehiculos_utilizados IS NOT NULL
                       AND vehiculos_utilizados != ''
                       GROUP BY vehiculos_utilizados
                       ORDER BY cantidad DESC
                       LIMIT 5`;

        console.log('Ejecutando query:', query);

        const [rows] = await db.execute(query);
        console.log('✅ Query ejecutada correctamente');
        console.log('Resultados:', rows);

    } catch (error) {
        console.error('❌ Error en query:', error.message);
        console.error('SQL State:', error.sqlState);
        console.error('Error Code:', error.code);
    }
}

testQuery();