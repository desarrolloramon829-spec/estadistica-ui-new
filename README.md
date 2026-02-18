# Sistema de Estadísticas Delictivas - Policía de Tucumán

Sistema completo de gestión y visualización de registros delictivos con sincronización automática desde archivos DBF de QGIS.

## Estructura del Proyecto

```
D:\Estadistica\
├── backend/           # Servidor Node.js + Express + Socket.IO
├── frontend/          # Script de sincronización DBF
└── webapp/            # Aplicación React + Vite
```

## Instalación y Configuración

### Backend

```bash
cd D:\Estadistica\backend
npm install
npm start
```

El backend corre en `http://192.168.1.85:3001`

### Frontend (Sincronización)

```bash
cd D:\Estadistica\frontend
npm install
```

El script `estadistica.js` debe ejecutarse mediante Tarea Programada de Windows cada 5 minutos.

### Webapp

```bash
cd D:\Estadistica\webapp
npm install
npm run dev
```

La aplicación web corre en `http://localhost:5173`

## Características

- ✅ Sincronización automática desde archivos DBF
- ✅ Sistema de autenticación con roles (admin, filtrador, consulta)
- ✅ Visualización en tiempo real con Socket.IO
- ✅ Filtrado por tipo (denuncias/procedimientos)
- ✅ Identificación de registros esclarecidos
- ✅ Detección de errores de carga
- ✅ Interfaz responsive y moderna

## Usuarios por Defecto

Los usuarios deben ser creados en la base de datos MySQL con contraseñas hasheadas usando bcrypt.

## Tecnologías

**Backend:**
- Node.js
- Express
- Socket.IO
- MySQL2
- JWT + Bcrypt

**Frontend:**
- React 18
- Vite
- React Router
- Axios
- Lucide React

**Sincronización:**
- Node.js
- dbf-reader
- MySQL2
