const mysql = require('mysql2/promise');

async function test() {
  const conn = await mysql.createConnection({
    host: '192.168.1.85',
    user: 'appuser',
    password: '7895123654',
    database: 'estadistica_delitos',
    port: 3306
  });
  const query = `SELECT mencionado FROM hechos_qgis WHERE id_comisaria = 56 AND NOT (UPPER(REPLACE(mencionado, '.', '')) REGEXP '.*(SUJ|SJ|AUT|AUTORES|AUTOR|MASC|FEM).*(DES|DESC|DESCONOCID|CONSTA).*|.*(DES|DESC|DESCONOCID|CONSTA).*(SUJ|SJ|AUT|AUTORES|AUTOR|MASC|FEM).*|^UN[[:space:]]+TAL\$' AND UPPER(REPLACE(mencionado, '.', '')) NOT REGEXP '^(UN[[:space:]]+TAL[[:space:]]+)?([A-ZÁÉÍÓÚÑ]{3,},[[:space:]]*[A-ZÁÉÍÓÚÑ]{3,}([[:space:]]+[A-ZÁÉÍÓÚÑ]{3,})*|[A-ZÁÉÍÓÚÑ]{3,}[[:space:]]+[A-ZÁÉÍÓÚÑ]{3,})') AND UPPER(REPLACE(mencionado, '.', '')) REGEXP '^(UN[[:space:]]+TAL[[:space:]]+)?([A-ZÁÉÍÓÚÑ]{3,},[[:space:]]*[A-ZÁÉÍÓÚÑ]{3,}([[:space:]]+[A-ZÁÉÍÓÚÑ]{3,})*|[A-ZÁÉÍÓÚÑ]{3,}[[:space:]]+[A-ZÁÉÍÓÚÑ]{3,})' LIMIT 20`;
  const [rows] = await conn.execute(query);
  console.log('Filtered mencionados:');
  rows.forEach((r, i) => console.log(i+1 + ': ' + r.mencionado));
  console.log('Total:', rows.length);
  await conn.end();
}

test().catch(console.error);