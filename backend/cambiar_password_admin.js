// Script para cambiar la contraseña del admin
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');

const dbConfig = {
  host: "192.168.1.85",
  user: "appuser",
  password: "7895123654",
  database: "estadistica_delitos",
  port: 3306,
};

async function cambiarPasswordAdmin() {
    const conn = await mysql.createConnection(dbConfig);

    try {
        console.log('🔐 Cambiando contraseña del admin...');

        // Nueva contraseña: admin123
        const nuevaPassword = 'admin123';
        const hashedPassword = await bcrypt.hash(nuevaPassword, 10);

        const [result] = await conn.execute(
            'UPDATE usuarios SET contraseña = ? WHERE email = ? AND rol = "admin"',
            [hashedPassword, 'admin@admin.com']
        );

        if (result.affectedRows > 0) {
            console.log('✅ Contraseña cambiada exitosamente');
            console.log('📧 Email: admin@admin.com');
            console.log('🔑 Nueva contraseña: admin123');
            console.log('');
            console.log('🚀 Ahora puedes ejecutar: node obtener_token_admin.js');
        } else {
            console.log('❌ No se pudo cambiar la contraseña. Verifica que el usuario existe.');
        }

    } catch (error) {
        console.error('❌ Error cambiando contraseña:', error.message);
    } finally {
        await conn.end();
    }
}

cambiarPasswordAdmin();