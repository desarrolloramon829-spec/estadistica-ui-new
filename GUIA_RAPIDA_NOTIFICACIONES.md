# 🔔 Sistema de Notificaciones - Guía de Inicio Rápido

## ✅ Lo que está implementado

- **Notificaciones en tiempo real** vía Socket.IO
- **Campanita con contador** de notificaciones no leídas
- **Panel desplegable** con lista de hechos nuevos
- **Centrado automático** del mapa al hacer clic
- **Detección automática** de hechos sincronizados
- **Notificaciones del navegador** (con permisos)

## 🚀 Inicio Rápido (3 pasos)

### Paso 1: Inicia el Backend

```bash
cd D:\Estadistica\backend
npm start
```

### Paso 2: Inicia el Frontend (en otra terminal)

```bash
cd D:\Estadistica\webapp
npm run dev
```

### Paso 3: Abre el navegador

```
http://localhost:5173
```

**Deberías ver la campanita 🔔 en la esquina superior derecha del mapa**

## 🧪 Probar Notificaciones

En una terminal en `D:\Estadistica\backend`, ejecuta:

```bash
# Prueba rápida
node probar_notificaciones.js

# Detectar hechos nuevos de las últimas 2 horas
node detectar_nuevos_hechos.js 2

# Verificar que todo funciona
node verificar_sistema.js
```

## 📋 Scripts Disponibles

| Script | Propósito |
|--------|-----------|
| `probar_notificaciones.js` | Envía notificaciones de prueba al mapa |
| `detectar_nuevos_hechos.js` | Busca hechos nuevos y los notifica |
| `generar_token.js` | Genera un token JWT válido |
| `verificar_sistema.js` | Verifica que todo funcione correctamente |
| `setup.js` | Configura automáticamente los tokens |

## 🔐 Tokens

Los tokens se generan automáticamente con la clave secreta en `.env`

- **Válidos por:** 24 horas
- **Automático:** Se actualizan cada vez que ejecutas `setup.js`
- **No requieren:** Credenciales ni contraseñas

## 🛑 Solución de Problemas

### "Backend no responde"
```bash
npm start  # En la carpeta backend
```

### "Token inválido"
```bash
node setup.js  # Regenerar tokens
```

### "No veo la campanita en el mapa"
1. Verifica que el frontend esté corriendo
2. Abre la consola del navegador (F12)
3. Busca errores de Socket.IO
4. Intenta recargar la página (F5)

### "Las notificaciones no se centran en el mapa"
- Asegúrate de que los hechos tengan coordenadas válidas
- Revisa la consola del navegador por errores

## 📚 Archivos Modificados

### Frontend
- `MapaDelitos.jsx` - Conexión Socket.IO y componente de notificaciones
- `MapaDelitos.css` - Estilos para la campanita y panel

### Backend
- `server.js` - Socket.IO ya configurado
- `routes/auth.js` - Endpoint `/dev-token` para desarrollo
- `routes/registros.js` - Endpoint `/notificar-nuevos-hechos`
- `sync_python.bat` - Llamada a `detectar_nuevos_hechos.js`

## 🎯 Flujo de Funcionamiento

```
Base de Datos (DBF)
        ↓
sync_python.bat (sincroniza datos)
        ↓
detectar_nuevos_hechos.js (detecta hechos nuevos)
        ↓
Backend (POST /notificar-nuevos-hechos)
        ↓
Socket.IO (emite evento 'nuevos-hechos')
        ↓
Frontend (MapaDelitos.jsx recibe y muestra)
        ↓
Usuario ve la campanita 🔔
```

## 🔒 Seguridad en Producción

⚠️ **IMPORTANTE:** El endpoint `/api/auth/dev-token` es solo para desarrollo

Antes de pasar a producción:
1. Remover el endpoint `/api/auth/dev-token` de `routes/auth.js`
2. Implementar autenticación real
3. Generar tokens de forma segura

## 📞 Soporte

Si algo no funciona:
1. Verifica los logs del backend
2. Revisa la consola del navegador (F12)
3. Ejecuta `node verificar_sistema.js`
4. Revisa el README de notificaciones completo

---

**¡Disfruta tu sistema de notificaciones! 🎉**