const dotenv = require("dotenv");
dotenv.config();
const fs = require("fs");
const mysql = require("mysql2/promise");

async function readDbfFile(ruta_dbf) {
  try {
    const dr = require("dbf-reader");
    if (dr && dr.Dbf && typeof dr.Dbf.read === "function") {
      const buffer = fs.readFileSync(ruta_dbf);
      const datatable = dr.Dbf.read(buffer);
      if (datatable && Array.isArray(datatable.rows)) {
        return datatable.rows;
      }
    }
  } catch (e) {}

  try {
    const dbfLib = require("dbf");
    if (dbfLib && typeof dbfLib.parse === "function") {
      const buffer = fs.readFileSync(ruta_dbf);
      const parsed = dbfLib.parse(buffer);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {}

  try {
    const NodeDbf = require("node-dbf");
    if (NodeDbf) {
      return await new Promise((resolve, reject) => {
        const rows = [];
        const reader = new NodeDbf(ruta_dbf, { encoding: "utf-8" });
        reader.on("record", (rec) => rows.push(rec));
        reader.on("end", () => resolve(rows));
        reader.on("error", (err) => reject(err));
        reader.parse();
      });
    }
  } catch (e) {}

  throw new Error("No se encontró una librería DBF compatible");
}

const dbConfig = {
  host: "192.168.1.85",
  user: "appuser",
  password: "7895123654",
  database: "estadistica_delitos",
  port: 3306,
};

const RUTA_DBF = 'Z:\\MAPA DEL DELITO\\SHAPES TRAILERS Y GARITAS\\TRAILERS Y GARITAS.dbf';

async function importarTrailersGaritas() {
  console.log('\n' + '='.repeat(60));
  console.log('📂 Importando Trailers y Garitas');
  console.log('='.repeat(60));

  if (!fs.existsSync(RUTA_DBF)) {
    console.error('❌ No se encuentra el archivo:', RUTA_DBF);
    return;
  }

  let records;
  try {
    records = await readDbfFile(RUTA_DBF);
    console.log('✅ DBF abierto:', records.length, 'registros');
    
    // Mostrar campos disponibles
    if (records.length > 0) {
      console.log('\n📋 Campos disponibles en el DBF:');
      console.log(Object.keys(records[0]).join(', '));
      console.log('\n📄 Primer registro de ejemplo:');
      console.log(records[0]);
      console.log('');
    }
  } catch (err) {
    console.error('❌ Error leyendo DBF:', err.message || err);
    return;
  }

  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Conectado a MySQL');

    // Eliminar tabla si existe para recrearla correctamente
    await connection.query('DROP TABLE IF EXISTS trailers_garitas');
    console.log('🗑️  Tabla anterior eliminada');

    // Crear tabla
    await connection.query(`
      CREATE TABLE trailers_garitas (
        OBJECTID INT AUTO_INCREMENT PRIMARY KEY,
        NOMBRE VARCHAR(255),
        DIRECCION VARCHAR(255),
        JURISDIC VARCHAR(100),
        DISTRICTO VARCHAR(100),
        TIPO VARCHAR(50),
        X DOUBLE,
        Y DOUBLE,
        coord_x DOUBLE,
        coord_y DOUBLE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✅ Tabla trailers_garitas verificada/creada');

    // Limpiar tabla
    await connection.query('DELETE FROM trailers_garitas');
    console.log('🗑️  Tabla limpiada');

    // Insertar registros
    let insertados = 0;
    let errores = 0;

    for (const record of records) {
      try {
        const nombre = record.NOMBRE || null;
        const direccion = record.DIRECCION || null;
        const jurisdic = record.JURISDIC || null;
        const districto = record.DISTRICTO || null;
        const tipo = record.TIPO || null;
        const x = record.X || null;
        const y = record.Y || null;

        await connection.query(
          `INSERT INTO trailers_garitas 
           (NOMBRE, DIRECCION, JURISDIC, DISTRICTO, TIPO, X, Y, coord_x, coord_y) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [nombre, direccion, jurisdic, districto, tipo, x, y, x, y]
        );
        insertados++;
      } catch (err) {
        errores++;
        if (errores <= 3) {
          console.error('❌ Error insertando registro:', err.message);
        }
      }
    }

    console.log('\n' + '='.repeat(60));
    console.log('✅ Importación completada');
    console.log('📊 Insertados:', insertados);
    console.log('❌ Errores:', errores);
    console.log('='.repeat(60));

  } catch (err) {
    console.error('❌ Error en la importación:', err);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// Ejecutar
importarTrailersGaritas().catch(console.error);
