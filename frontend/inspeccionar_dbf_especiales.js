const fs = require("fs");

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

async function inspeccionarDBF(ruta, nombre) {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`📋 Inspeccionando: ${nombre}`);
  console.log(`${'='.repeat(60)}`);
  console.log(`Ruta: ${ruta}`);
  
  try {
    const records = await readDbfFile(ruta);
    console.log(`\n✅ Total de registros: ${records.length}`);
    
    if (records.length > 0) {
      const primerRegistro = records[0];
      console.log(`\n📌 Campos del DBF (primer registro):`);
      console.log(JSON.stringify(primerRegistro, null, 2));
      
      console.log(`\n📊 Nombres de los campos:`);
      Object.keys(primerRegistro).forEach(key => {
        const valor = primerRegistro[key];
        const tipo = typeof valor;
        console.log(`  - ${key.padEnd(20)} (${tipo}) = ${String(valor).substring(0, 50)}`);
      });
    }
  } catch (err) {
    console.error(`❌ Error:`, err.message);
  }
}

async function main() {
  await inspeccionarDBF(
    'Z:\\MAPA DEL DELITO\\MAPAS DEL DELITO POR JURISDICCIONES\\CARGA ABIGEATO - copia1\\CARGA ABIGEATO - copia1\\CARGA ABIGEATO - copia1.dbf',
    'ABIGEATO'
  );
  
  await inspeccionarDBF(
    'Z:\\MAPA DEL DELITO\\MAPAS DEL DELITO POR JURISDICCIONES\\CARGA FINCAS - copia1\\CARGA FINCAS Copia1\\CARGA FINCAS Copia1.dbf',
    'FINCAS'
  );
}

main();
