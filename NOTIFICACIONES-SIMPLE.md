# 🔔 Notificaciones - Todo lo que Necesitas Saber

## ¿Cómo Funciona? (Simplifícado)

```
Operador carga hecho en DB
         ↓
sync_python.bat (cada 5 min)
         ↓
Mapa recarga datos
         ↓
Mapa compara: "¿Esto es nuevo?"
         ↓
SI → Se agrega a notificaciones
     Ves campanita 🔔 con contador
         ↓
Haces clic en campanita
         ↓
Ves la lista de hechos nuevos
         ↓
Haces clic en un hecho
         ↓
Mapa se centra en esa ubicación
```

## ¿Qué Ya Está Hecho?

✅ **Campanita en el mapa** - Ya visible en la esquina superior derecha
✅ **Detección automática** - Compara hechos anteriores con nuevos
✅ **Socket.IO** - Comunicación en tiempo real backend ↔ frontend
✅ **Enfoque automático** - Click en notificación = mapa centrado
✅ **Integración con sync** - Se ejecuta después de cada sincronización

## ¿Qué Necesitas Hacer?

### Opción 1: Esperar (La Forma Normal)
1. Los operadores cargan hechos en la BD
2. Cada 5 minutos se ejecuta `sync_python.bat`
3. Los hechos nuevos aparecen en el mapa como notificaciones
4. Ves la campanita 🔔
5. Haces clic para enfocar

### Opción 2: Probar Ahora (Para Desarrollo)
1. Abre el mapa: http://localhost:5173
2. Realiza una búsqueda (selecciona comisaría)
3. Agrega un hecho nuevo directamente en la BD (SQL)
4. Recarga la búsqueda
5. ¡Verás la notificación!

## Scripts Importantes

- **`notificaciones.js`** - Se ejecuta después de `sync_python.bat`
  - Busca hechos nuevos
  - Los emite al mapa vía Socket.IO

## Archivos Modificados

**Frontend** (`MapaDelitos.jsx`):
- Detecta hechos nuevos comparando estados
- Agrega a notificaciones automáticamente
- Socket.IO escucha eventos de nuevos hechos

**Backend** (`sync_python.bat`):
- Ahora ejecuta `notificaciones.js` después

**Backend** (`routes/registros.js`):
- Endpoint `/notificar-nuevos-hechos` sin autenticación

## Logs y Debugging

Abre la consola del navegador (F12) para ver:
```
✅ Conectado a notificaciones en tiempo real
🔔 Nuevos hechos recibidos: [...]
```

En la terminal del backend:
```
✅ Notificación emitida para X nuevos hechos
```

## ¿Y si algo no funciona?

1. **No veo la campanita:**
   - Recarga el mapa (F5)
   - Verifica que tengas hechos cargados

2. **No aparecen notificaciones:**
   - Realiza una búsqueda primero
   - Los hechos nuevos solo se notifican DESPUÉS de que hagas una búsqueda inicial

3. **El backend no responde:**
   - `npm start` en la carpeta backend
   - Espera a que diga "🚀 Servidor backend corriendo"

---

**¡Eso es todo!** El sistema está automático. Solo disfrútalo. 🎉