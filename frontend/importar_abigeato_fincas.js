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

function parsearFecha(fechaTexto) {
  if (!fechaTexto) return null;
  const match = fechaTexto.match(/(\d{1,2})-(\d{1,2})-(\d{4})/);
  if (!match) return null;
  const dia = match[1].padStart(2, "0");
  const mes = match[2].padStart(2, "0");
  const anio = match[3];
  return `${anio}-${mes}-${dia}`;
}

// Configuración de archivos
const archivos = [
  {
    tipo: 'ABIGEATO',
    nombre: 'Abigeato',
    ruta_dbf: 'Z:\\MAPA DEL DELITO\\MAPAS DEL DELITO POR JURISDICCIONES\\CARGA ABIGEATO - copia1\\CARGA ABIGEATO - copia1\\CARGA ABIGEATO - copia1.dbf',
    id_comisaria: null, // Sin comisaría específica
    categoria_especial: 'ABIGEATO'
  },
  {
    tipo: 'FINCAS',
    nombre: 'Fincas',
    ruta_dbf: 'Z:\\MAPA DEL DELITO\\MAPAS DEL DELITO POR JURISDICCIONES\\CARGA FINCAS - copia1\\CARGA FINCAS Copia1\\CARGA FINCAS Copia1.dbf',
    id_comisaria: null,
    categoria_especial: 'FINCAS'
  }
];

async function importarCategoria(config) {
  const { tipo, nombre, ruta_dbf, categoria_especial } = config;
  
  console.log(`\n${'='.repeat(60)}`);
  console.log(`📂 Importando: ${nombre}`);
  console.log(`${'='.repeat(60)}`);

  if (!fs.existsSync(ruta_dbf)) {
    console.error(`❌ No se encuentra el archivo: ${ruta_dbf}`);
    return;
  }

  let records;
  try {
    records = await readDbfFile(ruta_dbf);
    console.log(`✅ DBF abierto: ${records.length} registros`);
  } catch (err) {
    console.error(`❌ Error leyendo DBF:`, err.message || err);
    return;
  }

  const conn = await mysql.createConnection(dbConfig);

  try {
    // Marcar como inactivos los registros anteriores de esta categoría
    await conn.execute(
      `UPDATE hechos_qgis SET activo_en_dbf = 0 WHERE categoria_especial = ?`,
      [categoria_especial]
    );
    console.log(`🔄 Marcados registros anteriores como inactivos`);

    let insertados = 0;
    let actualizados = 0;
    let errores = 0;

    for (const rec of records) {
      try {
        const fecha_delito = parsearFecha(rec.FECHA_HECH);
        const coord_x = rec.X ? parseFloat(rec.X) : null;
        const coord_y = rec.Y ? parseFloat(rec.Y) : null;

        // Verificar si ya existe por nro_imagen_sumario
        const [existente] = await conn.execute(
          `SELECT id FROM hechos_qgis WHERE nro_imagen_sumario = ? AND categoria_especial = ?`,
          [rec.ID_N_SRIO || null, categoria_especial]
        );

        if (existente.length > 0) {
          // Actualizar registro existente
          await conn.execute(
            `UPDATE hechos_qgis 
             SET activo_en_dbf = 1,
                 delito_cometido = ?,
                 modus_operandi = ?,
                 fecha_delito = ?,
                 fecha_delito_date = ?,
                 hora_delito = ?,
                 direccion_hecho = ?,
                 lugar_hecho = ?,
                 detalle_lugar = ?,
                 elemento_sustraido = ?,
                 arma_utilizada = ?,
                 hecho_resuelto = ?,
                 coord_x = ?,
                 coord_y = ?,
                 id_allanamiento = ?,
                 reseña_hecho = ?
             WHERE id = ?`,
            [
              rec.DELITO || null,
              rec.MODUS_OPER || null,
              rec.FECHA_HECH || null,
              fecha_delito,
              rec.HORA_HECH || null,
              rec.DIREC_HECH || null,
              rec.LUGR_HECHO || null,
              rec.DET_LUG_HE || null,
              rec.ELEMN_SUST || null,
              rec.ARMA_UTILI || null,
              rec.HECH_RESUE || null,
              coord_x,
              coord_y,
              rec.ID_Alla || null,
              rec.RESEN_HECH || null,
              existente[0].id
            ]
          );
          actualizados++;
        } else {
          // Insertar nuevo registro
          await conn.execute(
            `INSERT INTO hechos_qgis (
              nro_imagen_sumario, delito_cometido, modus_operandi,
              fecha_delito, fecha_delito_date, hora_delito,
              direccion_hecho, lugar_hecho, detalle_lugar,
              elemento_sustraido, arma_utilizada, hecho_resuelto,
              coord_x, coord_y, id_allanamiento, reseña_hecho,
              activo_en_dbf, id_comisaria, categoria_especial
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, NULL, ?)`,
            [
              rec.ID_N_SRIO || null,
              rec.DELITO || null,
              rec.MODUS_OPER || null,
              rec.FECHA_HECH || null,
              fecha_delito,
              rec.HORA_HECH || null,
              rec.DIREC_HECH || null,
              rec.LUGR_HECHO || null,
              rec.DET_LUG_HE || null,
              rec.ELEMN_SUST || null,
              rec.ARMA_UTILI || null,
              rec.HECH_RESUE || null,
              coord_x,
              coord_y,
              rec.ID_Alla || null,
              rec.RESEN_HECH || null,
              categoria_especial
            ]
          );
          insertados++;
        }
      } catch (err) {
        errores++;
        console.error(`❌ Error procesando registro ${rec.ID_N_SRIO || 'sin_id'}:`, err.message);
      }
    }

    console.log(`\n📊 Resumen ${nombre}:`);
    console.log(`   ✅ Insertados: ${insertados}`);
    console.log(`   🔄 Actualizados: ${actualizados}`);
    console.log(`   ❌ Errores: ${errores}`);

  } finally {
    await conn.end();
  }
}

async function main() {
  console.log(`
╔════════════════════════════════════════════════════════════╗
║          IMPORTACIÓN ABIGEATO Y FINCAS                     ║
║          Base de datos: estadistica_delitos                ║
╚════════════════════════════════════════════════════════════╝
  `);

  // Verificar si existe el campo categoria_especial
  const conn = await mysql.createConnection(dbConfig);
  try {
    const [columns] = await conn.execute(
      `SHOW COLUMNS FROM hechos_qgis LIKE 'categoria_especial'`
    );
    
    if (columns.length === 0) {
      console.log('⚠️  Agregando campo categoria_especial a la tabla...');
      await conn.execute(
        `ALTER TABLE hechos_qgis ADD COLUMN categoria_especial VARCHAR(50) NULL AFTER id_comisaria`
      );
      await conn.execute(
        `CREATE INDEX idx_categoria_especial ON hechos_qgis(categoria_especial)`
      );
      console.log('✅ Campo agregado correctamente\n');
    }
  } finally {
    await conn.end();
  }

  // Importar cada categoría
  for (const archivo of archivos) {
    try {
      await importarCategoria(archivo);
    } catch (err) {
      console.error(`❌ Error general en ${archivo.nombre}:`, err);
    }
  }

  console.log(`\n${'='.repeat(60)}`);
  console.log('✅ Proceso completado');
  console.log(`${'='.repeat(60)}\n`);
}

main().catch(err => {
  console.error('❌ Error fatal:', err);
  process.exit(1);
});
