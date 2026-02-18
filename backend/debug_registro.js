const esCampoDesordenado = function(row) {
    const campos = {
        resuelto_por: row.resuelto_por,
        mencionado: row.mencionado,
        edad_victima: row.edad_victima,
        arma_utilizada: row.arma_utilizada,
        elemento_sustraido: row.elemento_sustraido,
        lugar_hecho: row.lugar_hecho,
        detalle_lugar: row.detalle_lugar
    };

    const patronesIncorrectos = {
        resuelto_por: [/^\{\d+\}$/, /^\d+$/, /ARMA_BLANCA|ARMA_DE_FUEGO/, /MOTOVEHICULO|AUTOMOTOR/, /CALLE|AVENIDA|PLAZA|PISO|DEPARTAMENTO/, /VIVIENDA|COMERCIO|VEHICULO/],
        mencionado: [/ARMA_BLANCA|ARMA_DE_FUEGO/, /MOTOVEHICULO|AUTOMOTOR|TELEFONO|CELULAR|BILLETERA/, /CALLE|AVENIDA|PLAZA|PISO|DEPARTAMENTO/, /VIVIENDA|COMERCIO|VEHICULO/, /^\d+$/],
        edad_victima: [/^[A-Z\s]+$/, /ARMA|CALLE|AVENIDA|PLAZA/, /\{.*\}/, /MOTOVEHICULO|AUTOMOTOR/],
        arma_utilizada: [/^[A-Z\s]{20,}$/, /CALLE|AVENIDA|PLAZA|PISO|DEPARTAMENTO/, /VIVIENDA|COMERCIO|VEHICULO/, /^\d+$/, /\{[^#{}]/],
        elemento_sustraido: [/^[A-Z\s]{30,}$/, /CALLE|AVENIDA|PLAZA|PISO|DEPARTAMENTO/, /VIVIENDA|COMERCIO/, /^\{\d+\}$/, /ARMA_BLANCA|ARMA_DE_FUEGO/]
    };

    for (const [campo, valor] of Object.entries(campos)) {
        if (!valor || valor.trim() === '' || valor.toUpperCase() === 'NO_CONSTA') continue;

        const valorUpper = valor.toUpperCase().trim();
        const patrones = patronesIncorrectos[campo];

        if (patrones) {
            for (const patron of patrones) {
                if (patron.test(valorUpper)) {
                    console.log(`Campo desordenado detectado: ${campo} contiene "${valor}" (coincide con patrón: ${patron})`);
                    return true;
                }
            }
        }

        if (campo === 'resuelto_por') {
            if (valor.length < 3 && !valorUpper.match(/^(DPI|PDI|UFU|DDI)$/) && !valorUpper.match(/^\{.*\}$/)) {
                console.log(`Campo desordenado detectado: resuelto_por "${valor}" es demasiado corto`);
                return true;
            }
        }
    }

    return false;
};

// Probar con el registro del usuario
const registro = {
    resuelto_por: '{}',
    mencionado: 'N/A',
    arma_utilizada: '{}',
    elemento_sustraido: '{BILLETERA}'
};

console.log('Probando registro ID: 26255...');
console.log('resuelto_por:', registro.resuelto_por);
console.log('mencionado:', registro.mencionado);
console.log('arma_utilizada:', registro.arma_utilizada);
console.log('elemento_sustraido:', registro.elemento_sustraido);

const resultado = esCampoDesordenado(registro);
console.log('Resultado:', resultado);

// Vamos a probar cada campo individualmente
console.log('\n--- Pruebas individuales ---');
for (const [campo, valor] of Object.entries(registro)) {
    console.log(`Campo ${campo}: "${valor}"`);
    if (valor && valor.trim() !== '' && valor.toUpperCase() !== 'NO_CONSTA') {
        // Simular la lógica para este campo
        const valorUpper = valor.toUpperCase().trim();
        console.log(`  Valor upper: "${valorUpper}"`);

        // Verificar longitud para resuelto_por
        if (campo === 'resuelto_por') {
            // resuelto_por no debería ser muy corto, excepto abreviaturas comunes o valores entre llaves
            if (valor.length < 3 && !valorUpper.match(/^(DPI|PDI|UFU|DDI)$/) && !valorUpper.match(/^\{.*\}$/)) {
                console.log(`  ERROR: longitud < 3 y no es abreviatura válida ni valor entre llaves`);
            } else {
                console.log(`  OK: longitud >= 3 o es abreviatura válida o valor entre llaves`);
            }
        }
    }
}