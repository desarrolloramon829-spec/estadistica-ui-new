// Script para verificar usuarios admin en la base de datos
const mysql = require('mysql2/promise');

const dbConfig = {
  host: "192.168.1.85",
  user: "appuser",
  password: "7895123654",
  database: "estadistica_delitos",
  port: 3306,
};

async function verificarUsuariosAdmin() {
    const conn = await mysql.createConnection(dbConfig);

    try {
        console.log('🔍 Verificando usuarios admin en la base de datos...\n');

        const [usuarios] = await conn.execute(
            'SELECT id_usuario, nombre, apellido, email, rol, activo FROM usuarios WHERE rol = "admin" AND activo = 1'
        );

        if (usuarios.length === 0) {
            console.log('❌ No se encontraron usuarios admin activos');
            console.log('');
            console.log('💡 Necesitas crear un usuario admin o verificar la tabla usuarios');
            console.log('   INSERT INTO usuarios (nombre, apellido, email, contraseña, rol, activo)');
            console.log('   VALUES ("Admin", "Sistema", "admin@estadistica.com", "$2b$10$encrypted_password", "admin", 1);');
            return;
        }

        console.log('✅ Usuarios admin encontrados:');
        usuarios.forEach((user, index) => {
            console.log(`${index + 1}. ${user.nombre} ${user.apellido} - ${user.email}`);
        });

        console.log('');
        console.log('📝 Usa una de estas cuentas para hacer login y obtener el token');
        console.log('   Ejecuta: node obtener_token_admin.js');
        console.log('   Y actualiza las credenciales en ese archivo si es necesario');

    } catch (error) {
        console.error('❌ Error consultando la base de datos:', error.message);
    } finally {
        await conn.end();
    }
}

verificarUsuariosAdmin();