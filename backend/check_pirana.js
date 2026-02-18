const db = require('./config/database');

(async () => {
    try {
        const [rows] = await db.execute(
            `SELECT DISTINCT modus_operandi 
             FROM hechos_qgis 
             WHERE modus_operandi LIKE '%PIRANA%' 
             LIMIT 5`
        );
        
        console.log('Valores de modus_operandi con PIRANA:');
        rows.forEach(row => {
            console.log(`"${row.modus_operandi}"`);
            console.log('Caracteres:', Array.from(row.modus_operandi).map(c => c.charCodeAt(0)));
            
            // Mostrar normalización
            let normalizado = row.modus_operandi.toUpperCase().trim();
            normalizado = normalizado.replace(/[()]/g, '_').replace(/\s+/g, '_').replace(/-/g, '_');
            console.log('Normalizado:', normalizado);
            console.log('---');
        });
    } catch (error) {
        console.error('Error:', error);
    } finally {
        process.exit();
    }
})();
