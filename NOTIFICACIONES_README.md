# Sistema de Notificaciones en Tiempo Real para Mapa Delitos

## Descripción
El mapa ahora incluye un sistema de notificaciones en tiempo real que alerta sobre nuevos hechos delictivos sincronizados automáticamente cada 5 minutos.

## Funcionalidades Implementadas

### 🔔 Notificaciones en la Interfaz
- **Campanita con contador**: Muestra el número de notificaciones no leídas
- **Panel de notificaciones**: Lista desplegable con detalles de cada hecho nuevo
- **Centrado automático**: Al hacer clic en una notificación, el mapa se centra en la ubicación del hecho
- **Marcado como leído**: Opción para marcar notificaciones individuales como leídas

### 🔄 Detección Automática
- **Socket.IO**: Conexión en tiempo real entre frontend y backend
- **Detección de nuevos hechos**: Script que identifica hechos insertados recientemente
- **Notificaciones del navegador**: Alertas del sistema operativo (con permiso)

## Archivos Modificados/Creados

### Frontend
- `MapaDelitos.jsx`: Añadido componente de notificaciones y conexión Socket.IO
- `MapaDelitos.css`: Estilos para la interfaz de notificaciones

### Backend
- `server.js`: Ya tenía Socket.IO configurado
- `routes/registros.js`: Nuevo endpoint `/notificar-nuevos-hechos`
- `detectar_nuevos_hechos.js`: Script para detectar y notificar hechos nuevos
- `probar_notificaciones.js`: Script de prueba

### Scripts de Sincronización
- `sync_python.bat`: Modificado para ejecutar notificaciones después de la sincronización

## 🚀 Inicio Rápido (Opción 1 - Automático)

```bash
# Configuración automática (recomendado)
cd backend
npm start                    # Inicia el backend
node setup_notificaciones.js # Configura todo automáticamente
node probar_notificaciones.js # Prueba las notificaciones
```

## 🚀 Inicio Rápido (Opción 2 - Manual)

### 1. Obtener Token de Admin
```bash
cd backend
npm start
node obtener_token_dev.js
```

### 2. Configurar Scripts Manualmente
Copia el token obtenido y reemplaza `TU_TOKEN_AQUI` en:
- `backend/probar_notificaciones.js`
- `backend/detectar_nuevos_hechos.js`

### 3. Probar
```bash
node probar_notificaciones.js
```

## Configuración

### 1. Token de Autenticación
Para que funcione la notificación automática, necesitas configurar un token de admin válido en:
- `detectar_nuevos_hechos.js` (línea con 'TU_TOKEN_ADMIN_AQUI')
- `probar_notificaciones.js`

Obtén el token iniciando sesión como admin y copiándolo del localStorage o cookies.

### 2. Permisos del Navegador
El sistema solicita permisos para notificaciones del navegador al cargar el mapa.

## Uso

### Automático
- Las notificaciones se envían automáticamente después de cada sincronización exitosa
- El script `detectar_nuevos_hechos.js 2` busca hechos de las últimas 2 horas

### Manual
```bash
# Probar notificaciones
node backend/probar_notificaciones.js

# Detectar hechos nuevos manualmente
node backend/detectar_nuevos_hechos.js 1  # Última hora
```

### En el Mapa
- La campanita aparece en la esquina superior derecha del header
- El contador rojo muestra notificaciones no leídas
- Haz clic en la campanita para ver la lista
- Haz clic en cualquier notificación para centrar el mapa en ese hecho
- Usa el botón 🗑️ para limpiar todas las notificaciones

## Notas Técnicas

- **Límite**: Se mantienen máximo 50 notificaciones para evitar sobrecarga
- **Formato**: Los hechos se convierten a GeoJSON para compatibilidad con el mapa
- **Rendimiento**: Las notificaciones no afectan el rendimiento del mapa
- **Persistencia**: Las notificaciones se pierden al recargar la página (por diseño)

## Solución de Problemas

### No llegan notificaciones
1. Verifica que el backend esté ejecutándose
2. Revisa la consola del navegador por errores de conexión Socket.IO
3. Confirma que tienes permisos de notificaciones del navegador

### Error de token
1. Obtén un token válido de admin
2. Actualiza los scripts con el token correcto

### Notificaciones no se centran
1. Verifica que el hecho tenga coordenadas válidas (lng, lat)
2. Revisa la consola por errores de centrado