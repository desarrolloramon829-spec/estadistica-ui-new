const bcrypt = require('bcrypt');

async function hashPassword() {
    const password = '7895123654';
    const saltRounds = 10;
    
    try {
        const hashedPassword = await bcrypt.hash(password, saltRounds);
        console.log('Contraseña original:', password);
        console.log('Contraseña hasheada:', hashedPassword);
        console.log('\nSQL para insertar usuario:');
        console.log(`INSERT INTO usuarios (nombre, apellido, email, contraseña, rol, activo) VALUES ('Admin', 'Sistema', 'admin@admin.com', '${hashedPassword}', 'admin', 1);`);
    } catch (error) {
        console.error('Error hasheando contraseña:', error);
    }
}

hashPassword();