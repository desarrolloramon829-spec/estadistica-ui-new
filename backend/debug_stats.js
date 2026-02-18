const mysql = require('mysql2/promise');
require('dotenv').config();

async function debugStats() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });

    console.log('=== ANÁLISIS DE ESTADÍSTICAS ===\n');

    // Verificar qué años tenemos
    const [yearResult] = await connection.execute('SELECT YEAR(fecha_delito) as year, COUNT(*) as total FROM hechos_qgis GROUP BY YEAR(fecha_delito) ORDER BY year DESC LIMIT 5');
    console.log('AÑOS DISPONIBLES:');
    yearResult.forEach(row => {
        console.log(`- ${row.year}: ${row.total} registros`);
    });
    console.log('');

    // Total de registros (sin filtro de año)
    const [totalResult] = await connection.execute('SELECT COUNT(*) as total FROM hechos_qgis');
    console.log(`Total registros: ${totalResult[0].total}\n`);

    // Análisis de denuncias
    const [denunciasResult] = await connection.execute(`
        SELECT 
            COUNT(*) as total_denuncias,
            SUM(CASE WHEN UPPER(nro_imagen_sumario) LIKE 'D-%' THEN 1 ELSE 0 END) as d_guion,
            SUM(CASE WHEN UPPER(nro_imagen_sumario) LIKE 'IMG.D%' THEN 1 ELSE 0 END) as img_d
        FROM hechos_qgis 
        WHERE (UPPER(nro_imagen_sumario) LIKE 'D-%' OR UPPER(nro_imagen_sumario) LIKE 'IMG.D%')
    `);
    console.log('DENUNCIAS:');
    console.log(`- Con D-: ${denunciasResult[0].d_guion}`);
    console.log(`- Con IMG.D: ${denunciasResult[0].img_d}`);
    console.log(`- Total denuncias: ${denunciasResult[0].total_denuncias}\n`);

    // Análisis de procedimientos en sumario
    const [procSumarioResult] = await connection.execute(`
        SELECT 
            COUNT(*) as total_proc_sumario,
            SUM(CASE WHEN UPPER(nro_imagen_sumario) LIKE 'A-%' THEN 1 ELSE 0 END) as a_guion,
            SUM(CASE WHEN UPPER(nro_imagen_sumario) LIKE 'IMG.A%' THEN 1 ELSE 0 END) as img_a,
            SUM(CASE WHEN UPPER(nro_imagen_sumario) LIKE 'EXCEL%' THEN 1 ELSE 0 END) as excel,
            SUM(CASE WHEN UPPER(nro_imagen_sumario) LIKE 'MEMORANDUM%' THEN 1 ELSE 0 END) as memo
        FROM hechos_qgis 
        WHERE (UPPER(nro_imagen_sumario) LIKE 'A-%' OR UPPER(nro_imagen_sumario) LIKE 'IMG.A%' 
             OR UPPER(nro_imagen_sumario) LIKE 'EXCEL%' OR UPPER(nro_imagen_sumario) LIKE 'MEMORANDUM%')
    `);
    console.log('PROCEDIMIENTOS EN SUMARIO:');
    console.log(`- Con A-: ${procSumarioResult[0].a_guion}`);
    console.log(`- Con IMG.A: ${procSumarioResult[0].img_a}`);
    console.log(`- Con EXCEL: ${procSumarioResult[0].excel}`);
    console.log(`- Con MEMORANDUM: ${procSumarioResult[0].memo}`);
    console.log(`- Total procedimientos sumario: ${procSumarioResult[0].total_proc_sumario}\n`);

    // Análisis de procedimientos en allanamiento
    const [procAllaResult] = await connection.execute(`
        SELECT 
            COUNT(*) as total_proc_alla,
            SUM(CASE WHEN UPPER(id_allanamiento) LIKE 'A-%' THEN 1 ELSE 0 END) as a_guion,
            SUM(CASE WHEN UPPER(id_allanamiento) LIKE 'IMG.A%' THEN 1 ELSE 0 END) as img_a,
            SUM(CASE WHEN UPPER(id_allanamiento) LIKE 'EXCEL%' THEN 1 ELSE 0 END) as excel,
            SUM(CASE WHEN UPPER(id_allanamiento) LIKE 'MEMORANDUM%' THEN 1 ELSE 0 END) as memo
        FROM hechos_qgis 
        WHERE id_allanamiento IS NOT NULL AND id_allanamiento != ''
        AND (UPPER(id_allanamiento) LIKE 'A-%' OR UPPER(id_allanamiento) LIKE 'IMG.A%' 
             OR UPPER(id_allanamiento) LIKE 'EXCEL%' OR UPPER(id_allanamiento) LIKE 'MEMORANDUM%')
    `);
    console.log('PROCEDIMIENTOS EN ALLANAMIENTO:');
    console.log(`- Con A-: ${procAllaResult[0].a_guion}`);
    console.log(`- Con IMG.A: ${procAllaResult[0].img_a}`);
    console.log(`- Con EXCEL: ${procAllaResult[0].excel}`);
    console.log(`- Con MEMORANDUM: ${procAllaResult[0].memo}`);
    console.log(`- Total procedimientos allanamiento: ${procAllaResult[0].total_proc_alla}\n`);

    // Ejemplos de registros
    const [ejemplos] = await connection.execute(`
        SELECT nro_imagen_sumario, id_allanamiento, fecha_delito 
        FROM hechos_qgis 
        LIMIT 10
    `);
    console.log('EJEMPLOS DE REGISTROS:');
    ejemplos.forEach((row, i) => {
        console.log(`${i+1}. Sumario: "${row.nro_imagen_sumario}" | Allanamiento: "${row.id_allanamiento}" | Fecha: ${row.fecha_delito}`);
    });

    await connection.end();
}

debugStats().catch(console.error);