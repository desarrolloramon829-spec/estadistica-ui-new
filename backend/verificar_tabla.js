const db = require('./config/database');

async function verificarTabla() {
    try {
        const [rows] = await db.execute('SHOW TABLES LIKE "historial_analisis_ia"');
        console.log('Tabla historial_analisis_ia existe:', rows.length > 0 ? 'Sí' : 'No');

        if (rows.length > 0) {
            const [columns] = await db.execute('DESCRIBE historial_analisis_ia');
            console.log('Columnas de la tabla:');
            columns.forEach(col => {
                console.log(`- ${col.Field}: ${col.Type}`);
            });
        }
    } catch (error) {
        console.error('Error:', error);
    } finally {
        process.exit(0);
    }
}

verificarTabla();