const VALIDACIONES_DELITO_MODUS = {
    'ROBO': ['ARREBATO', 'ROBO_MOTOVEHICULO','ROBO_TRANSFORMADORES__EDET_', 'ROBO_AUTOMOTOR', 'PIRANA__4_O_MAS_DELINCUENTES_', 'CLAVERO_AUTOS', 'BOQUETERO', 'ROMPE_VIDRIO', 'OPORTUNISTA', 'ESCRUCHE', 'SALIDERA'],
};

function esDelitoModusInvalido(delito, modus) {
    if (!delito || !modus) return false;
    
    const delitoNorm = delito.toUpperCase().trim().replace(/\s+/g, '_').replace(/-/g, '_');
    let modusNorm = modus.toUpperCase().trim();
    // Reemplazar paréntesis, espacios y guiones por guiones bajos
    modusNorm = modusNorm.replace(/[()]/g, '_').replace(/\s+/g, '_').replace(/-/g, '_');
    
    // Extraer el nombre del delito si viene con código
    let delitoKey = delitoNorm;
    if (delitoNorm.includes('_') && /^\d+_/.test(delitoNorm)) {
        delitoKey = delitoNorm.split('_').slice(1).join('_');
    }
    
    const modusValidos = VALIDACIONES_DELITO_MODUS[delitoKey];
    if (!modusValidos) return false;
    
    return !modusValidos.includes(modusNorm);
}

// Test
const delito = 'ROBO';
const modus = 'PIRANA (4 O MAS DELINCUENTES)';

console.log('Delito:', delito);
console.log('Modus original:', modus);

const delitoNorm = delito.toUpperCase().trim().replace(/\s+/g, '_').replace(/-/g, '_');
let modusNorm = modus.toUpperCase().trim();
modusNorm = modusNorm.replace(/[()]/g, '_').replace(/\s+/g, '_').replace(/-/g, '_');

console.log('Delito normalizado:', delitoNorm);
console.log('Modus normalizado:', modusNorm);
console.log('Modus válidos para ROBO:', VALIDACIONES_DELITO_MODUS['ROBO']);
console.log('¿Está en la lista?:', VALIDACIONES_DELITO_MODUS['ROBO'].includes(modusNorm));
console.log('¿Es inválido?:', esDelitoModusInvalido(delito, modus));
console.log('\nResultado esperado: false (NO es inválido, ES válido)');
