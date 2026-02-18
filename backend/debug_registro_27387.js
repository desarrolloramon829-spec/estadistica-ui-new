// Script para probar el registro ID 27387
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
        arma_utilizada: [/^[A-Z\s]{20,}$/, /CALLE|AVENIDA|PLAZA|PISO|DEPARTAMENTO/, /VIVIENDA|COMERCIO|VEHICULO/, /^\d+$/],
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
    resuelto_por: 'N/A',
    mencionado: 'UN TAL MATIAS CONTRERAS',
    arma_utilizada: '{ARMA_DE_FUEGO}',
    elemento_sustraido: '{BICICLETA}',
    lugar_hecho: 'VIA_PUBLICA',
    detalle_lugar: 'CALLE'
};

console.log('Probando registro ID: 27387...');
console.log('resuelto_por:', registro.resuelto_por);
console.log('mencionado:', registro.mencionado);
console.log('arma_utilizada:', registro.arma_utilizada);
console.log('elemento_sustraido:', registro.elemento_sustraido);
console.log('lugar_hecho:', registro.lugar_hecho);
console.log('detalle_lugar:', registro.detalle_lugar);

const resultado = esCampoDesordenado(registro);
console.log('Resultado:', resultado);

// Pruebas individuales
console.log('\n--- Pruebas individuales ---');
for (const [campo, valor] of Object.entries(registro)) {
    if (!valor || valor.trim() === '' || valor.toUpperCase() === 'NO_CONSTA') {
        console.log(`Campo ${campo}: "${valor}" - SKIP (vacío o NO_CONSTA)`);
        continue;
    }

    const valorUpper = valor.toUpperCase().trim();
    const patrones = {
        resuelto_por: [/^\{\d+\}$/, /^\d+$/, /ARMA_BLANCA|ARMA_DE_FUEGO/, /MOTOVEHICULO|AUTOMOTOR/, /CALLE|AVENIDA|PLAZA|PISO|DEPARTAMENTO/, /VIVIENDA|COMERCIO|VEHICULO/],
        mencionado: [/ARMA_BLANCA|ARMA_DE_FUEGO/, /MOTOVEHICULO|AUTOMOTOR|TELEFONO|CELULAR|BILLETERA/, /CALLE|AVENIDA|PLAZA|PISO|DEPARTAMENTO/, /VIVIENDA|COMERCIO|VEHICULO/, /^\d+$/],
        edad_victima: [/^[A-Z\s]+$/, /ARMA|CALLE|AVENIDA|PLAZA/, /\{.*\}/, /MOTOVEHICULO|AUTOMOTOR/],
        arma_utilizada: [/^[A-Z\s]{20,}$/, /CALLE|AVENIDA|PLAZA|PISO|DEPARTAMENTO/, /VIVIENDA|COMERCIO|VEHICULO/, /^\d+$/],
        elemento_sustraido: [/^[A-Z\s]{30,}$/, /CALLE|AVENIDA|PLAZA|PISO|DEPARTAMENTO/, /VIVIENDA|COMERCIO/, /^\{\d+\}$/, /ARMA_BLANCA|ARMA_DE_FUEGO/]
    }[campo];

    let esError = false;
    if (patrones) {
        for (const patron of patrones) {
            if (patron.test(valorUpper)) {
                console.log(`Campo ${campo}: "${valor}" - ERROR (coincide con patrón: ${patron})`);
                esError = true;
                break;
            }
        }
    }

    if (campo === 'resuelto_por') {
        if (valor.length < 3 && !valorUpper.match(/^(DPI|PDI|UFU|DDI)$/) && !valorUpper.match(/^\{.*\}$/)) {
            console.log(`Campo ${campo}: "${valor}" - ERROR (demasiado corto)`);
            esError = true;
        }
    }

    if (!esError) {
        console.log(`Campo ${campo}: "${valor}" - OK`);
    }
}